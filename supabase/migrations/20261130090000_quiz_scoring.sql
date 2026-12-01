-- SEMTECH ACADEMY: server-side quiz scoring
--
-- Clients cannot insert into quiz_attempts or read questions.correct_answer.
-- The only way to record an attempt is this function: it scores the submitted
-- answers against the stored answer key and inserts the attempt for the
-- calling user. A forged score is therefore impossible, even with a direct
-- API call using the user's own session.

create or replace function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_total integer;
  v_correct integer := 0;
  v_flags jsonb := '[]'::jsonb;
  v_index integer := 0;
  v_answer integer;
  v_score integer;
  v_attempt_id uuid;
  v_completed_at timestamptz;
  q record;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then
    raise exception 'answers must be a JSON array' using errcode = '22023';
  end if;

  select count(*) into v_total
  from public.questions qu
  join public.quizzes qz on qz.id = qu.quiz_id
  join public.lessons l on l.id = qz.lesson_id
  where qu.quiz_id = p_quiz_id and l.published;

  if v_total = 0 then
    raise exception 'quiz not found' using errcode = 'P0002';
  end if;

  if jsonb_array_length(p_answers) <> v_total then
    raise exception 'expected % answers, got %', v_total, jsonb_array_length(p_answers) using errcode = '22023';
  end if;

  for q in
    select correct_answer from public.questions where quiz_id = p_quiz_id order by sort_order, id
  loop
    -- Accept only non-negative whole numbers; anything else counts as wrong.
    if jsonb_typeof(p_answers -> v_index) = 'number' and (p_answers ->> v_index) ~ '^[0-9]{1,3}$' then
      v_answer := (p_answers ->> v_index)::integer;
    else
      v_answer := null;
    end if;

    if v_answer is not null and v_answer = q.correct_answer then
      v_correct := v_correct + 1;
      v_flags := v_flags || 'true'::jsonb;
    else
      v_flags := v_flags || 'false'::jsonb;
    end if;
    v_index := v_index + 1;
  end loop;

  v_score := round(100.0 * v_correct / v_total);

  insert into public.quiz_attempts (user_id, quiz_id, score, answers)
  values (v_user, p_quiz_id, v_score, p_answers)
  returning id, completed_at into v_attempt_id, v_completed_at;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score', v_score,
    'correct', v_flags,
    'completed_at', v_completed_at
  );
end;
$$;

revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public;
revoke all on function public.submit_quiz_attempt(uuid, jsonb) from anon;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
