import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const sensorsAndActuators: Lesson = {
  slug: "sensors-and-actuators",
  title: t("Sensors and Actuators: How Equipment Senses and Acts", "Sensor dan Aktuator: Cara Peralatan Merasakan dan Bertindak"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Sensors", "Actuators"],

  introduction: [
    t(
      "A semiconductor tool is a loop of sensing and acting. Sensors report what is happening (wafer present, door closed, pressure, temperature); a controller decides; actuators make it happen (open a valve, move a robot, heat a plate). Most equipment faults show up somewhere in this loop.",
      "Peralatan semikonduktor adalah siklus merasakan dan bertindak. Sensor melaporkan apa yang terjadi (wafer ada, pintu tertutup, tekanan, suhu); controller memutuskan; aktuator mewujudkannya (membuka valve, menggerakkan robot, memanaskan pelat). Sebagian besar gangguan peralatan muncul di suatu titik dalam siklus ini.",
    ),
  ],

  objectives: [
    t("Describe the sense–decide–act loop.", "Menjelaskan siklus rasakan–putuskan–bertindak."),
    t("Distinguish discrete (on/off) and analog sensors, with examples.", "Membedakan sensor diskrit (on/off) dan analog, beserta contohnya."),
    t("Name common actuators on equipment.", "Menyebutkan aktuator umum pada peralatan."),
    t("Convert a 4–20 mA signal to an engineering value.", "Mengonversi sinyal 4–20 mA menjadi nilai teknik."),
  ],

  explanation: [
    { type: "heading", text: t("The control loop", "Siklus kontrol") },
    {
      type: "flow",
      steps: [
        t("Physical quantity (pressure, position…)", "Besaran fisik (tekanan, posisi…)"),
        t("Sensor", "Sensor"),
        t("Electrical signal", "Sinyal listrik"),
        t("Controller (PLC)", "Controller (PLC)"),
        t("Output signal", "Sinyal keluaran"),
        t("Actuator", "Aktuator"),
        t("Change in the process", "Perubahan pada proses"),
      ],
      caption: t("Sense, decide, act, and sense the result again.", "Rasakan, putuskan, bertindak, lalu rasakan hasilnya kembali."),
    },
    {
      type: "paragraph",
      text: t(
        "A sensor converts a physical quantity into an electrical signal. A controller, usually a programmable logic controller (PLC), reads the signals and runs logic. Its outputs drive actuators, which change the physical world, and sensors then report the new state. When a sensor reports the result of an action (\"valve is now open\"), that is feedback.",
        "Sensor mengubah besaran fisik menjadi sinyal listrik. Controller, biasanya programmable logic controller (PLC), membaca sinyal dan menjalankan logika. Keluarannya menggerakkan aktuator yang mengubah dunia fisik, lalu sensor melaporkan keadaan baru. Ketika sensor melaporkan hasil suatu tindakan (\"valve kini terbuka\"), itulah umpan balik (feedback).",
      ),
    },
    { type: "heading", text: t("Discrete sensors", "Sensor diskrit") },
    {
      type: "paragraph",
      text: t(
        "Discrete sensors answer yes or no. Limit and reed switches confirm a cylinder or door has reached its end position. Inductive proximity sensors detect nearby metal without contact. Photoelectric sensors detect whether a light beam is blocked, for example by a wafer. Pressure switches report whether a pressure is above or below a set point, such as \"vacuum OK\" or \"compressed air OK\". Each gives an ON or OFF signal, usually 24 V DC or 0 V.",
        "Sensor diskrit menjawab ya atau tidak. Limit switch dan reed switch mengonfirmasi bahwa silinder atau pintu telah mencapai posisi ujungnya. Sensor proximity induktif mendeteksi logam di dekatnya tanpa sentuhan. Sensor fotoelektrik mendeteksi apakah berkas cahaya terhalang, misalnya oleh wafer. Pressure switch melaporkan apakah tekanan di atas atau di bawah set point, seperti \"vakum OK\" atau \"udara bertekanan OK\". Masing-masing memberi sinyal ON atau OFF, biasanya 24 V DC atau 0 V.",
      ),
    },
    { type: "heading", text: t("Analog sensors", "Sensor analog") },
    {
      type: "paragraph",
      text: t(
        "Analog sensors report how much. Thermocouples produce a small voltage that depends on temperature; RTDs change resistance with temperature (Track 01). Pressure transducers and gauges output a voltage (for example 0–10 V) or a current (4–20 mA) proportional to pressure. The controller scales the signal back into engineering units.",
        "Sensor analog melaporkan seberapa banyak. Termokopel menghasilkan tegangan kecil yang bergantung pada suhu; RTD mengubah hambatan seiring suhu (Jalur 01). Pressure transducer dan gauge mengeluarkan tegangan (misalnya 0–10 V) atau arus (4–20 mA) yang sebanding dengan tekanan. Controller menskalakan sinyal kembali ke satuan teknik.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "For a 4–20 mA transmitter, 4 mA represents the bottom of the range and 20 mA the top, so the span is 16 mA. The value is: value = min + (I − 4) / 16 × (max − min). A reading near 0 mA means a broken loop, not a low value.",
        "Untuk transmitter 4–20 mA, 4 mA mewakili bagian bawah rentang dan 20 mA bagian atas, sehingga span-nya 16 mA. Nilainya adalah: nilai = min + (I − 4) / 16 × (maks − min). Pembacaan mendekati 0 mA berarti loop putus, bukan nilai rendah.",
      ),
    },
    { type: "heading", text: t("Actuators", "Aktuator") },
    {
      type: "paragraph",
      text: t(
        "Actuators turn controller outputs into action: solenoid valves (switch air or gas), motors (robots, pumps, stages), heaters (resistive elements driven through relays or solid-state switches) and indicator lights or buzzers. Large loads are not switched directly by a PLC output; an intermediate relay or contactor takes the current (next lesson).",
        "Aktuator mengubah keluaran controller menjadi tindakan: solenoid valve (mengalirkan udara atau gas), motor (robot, pompa, stage), heater (elemen resistif yang dikendalikan melalui relay atau sakelar solid-state), serta lampu indikator atau buzzer. Beban besar tidak dialihkan langsung oleh keluaran PLC; relay atau kontaktor perantara yang menanggung arusnya (pelajaran berikutnya).",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "When a tool reports \"valve did not open\", ask which part of the loop failed: the output command, the wiring, the solenoid, the air supply, the valve itself, or the position sensor that should have confirmed it.",
        "Ketika peralatan melaporkan \"valve tidak membuka\", tanyakan bagian siklus mana yang gagal: perintah keluaran, kabel, solenoid, pasokan udara, valve itu sendiri, atau sensor posisi yang seharusnya mengonfirmasinya.",
      ),
    },
  ],

  terminology: [
    { term: t("Sensor", "Sensor"), definition: t("Converts a physical quantity into an electrical signal.", "Mengubah besaran fisik menjadi sinyal listrik.") },
    { term: t("Actuator", "Aktuator"), definition: t("Converts a control signal into physical action.", "Mengubah sinyal kontrol menjadi tindakan fisik.") },
    { term: t("PLC", "PLC"), definition: t("Programmable logic controller: industrial computer for control.", "Programmable logic controller: komputer industri untuk kontrol.") },
    { term: t("Discrete signal", "Sinyal diskrit"), definition: t("Only two states: ON or OFF.", "Hanya dua keadaan: ON atau OFF.") },
    { term: t("Analog signal", "Sinyal analog"), definition: t("Continuously variable value within a range.", "Nilai yang berubah kontinu dalam suatu rentang.") },
    { term: t("Proximity sensor", "Sensor proximity"), definition: t("Detects an object nearby without contact.", "Mendeteksi objek di dekatnya tanpa sentuhan.") },
    { term: t("Transmitter", "Transmitter"), definition: t("Sensor electronics that output a standard signal (e.g. 4–20 mA).", "Elektronik sensor yang mengeluarkan sinyal standar (mis. 4–20 mA).") },
    { term: t("Feedback", "Umpan balik"), definition: t("A sensor reading that reports the result of an action.", "Pembacaan sensor yang melaporkan hasil suatu tindakan.") },
    { term: t("Span", "Span"), definition: t("Difference between the top and bottom of a range.", "Selisih antara batas atas dan bawah suatu rentang.") },
  ],

  equations: [
    {
      expression: "value = min + (I − 4 mA) / 16 mA × (max − min)",
      meaning: t("Scale a 4–20 mA signal to its engineering range.", "Menskalakan sinyal 4–20 mA ke rentang tekniknya."),
      variables: [
        { symbol: "I", name: t("Loop current", "Arus loop"), unit: "mA" },
        { symbol: "min, max", name: t("Range ends of the transmitter", "Batas rentang transmitter"), unit: "kPa, °C, …" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Pressure transmitter", "Pressure transmitter"),
      problem: t("A 0–100 kPa transmitter reads 12 mA. What is the pressure?", "Transmitter 0–100 kPa terbaca 12 mA. Berapa tekanannya?"),
      steps: [t("(12 − 4) / 16 = 0.5", "(12 − 4) / 16 = 0,5"), t("0 + 0.5 × 100 kPa", "0 + 0,5 × 100 kPa")],
      answer: t("50 kPa", "50 kPa"),
    },
    {
      title: t("Temperature range with offset", "Rentang suhu dengan offset"),
      problem: t("A transmitter scaled −50 to 150 °C reads 8 mA. What is the temperature?", "Transmitter berskala −50 hingga 150 °C terbaca 8 mA. Berapa suhunya?"),
      steps: [t("(8 − 4) / 16 = 0.25", "(8 − 4) / 16 = 0,25"), t("−50 + 0.25 × 200", "−50 + 0,25 × 200")],
      answer: t("0 °C", "0 °C"),
    },
  ],

  applications: [
    t(
      "Wafer-presence sensors in load ports, robots and chambers prevent a robot from placing a wafer onto another wafer.",
      "Sensor keberadaan wafer di load port, robot, dan chamber mencegah robot meletakkan wafer di atas wafer lain.",
    ),
    t(
      "Door-closed switches and vacuum switches feed interlocks that stop gas or power when conditions are unsafe.",
      "Sakelar pintu tertutup dan sakelar vakum menjadi masukan interlock yang menghentikan gas atau daya saat kondisi tidak aman.",
    ),
    t(
      "Mass flow controllers both act (set gas flow) and sense (report actual flow), a complete small control loop in one device.",
      "Mass flow controller sekaligus bertindak (menetapkan aliran gas) dan merasakan (melaporkan aliran aktual), sebuah siklus kontrol kecil yang lengkap dalam satu perangkat.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Reading 0 mA as the bottom of the range.", "Membaca 0 mA sebagai batas bawah rentang."),
      correction: t("4 mA is the bottom; 0 mA means a broken loop or failed transmitter.", "4 mA adalah batas bawah; 0 mA berarti loop putus atau transmitter rusak."),
    },
    {
      mistake: t("Replacing an actuator when the feedback sensor is at fault.", "Mengganti aktuator padahal sensor umpan baliknya yang bermasalah."),
      correction: t("Check whether the motion actually happened before blaming the actuator.", "Periksa apakah gerakan benar-benar terjadi sebelum menyalahkan aktuator."),
    },
    {
      mistake: t("Forgetting the minimum when the range does not start at zero.", "Lupa nilai minimum ketika rentang tidak dimulai dari nol."),
      correction: t("Always add the range minimum after scaling.", "Selalu tambahkan nilai minimum rentang setelah penskalaan."),
    },
  ],

  exercises: [
    {
      prompt: t("A 0–10 bar transmitter reads 16 mA. What pressure is that?", "Transmitter 0–10 bar terbaca 16 mA. Berapa tekanannya?"),
      solution: t("(16 − 4) / 16 = 0.75; 0.75 × 10 = 7.5 bar.", "(16 − 4) / 16 = 0,75; 0,75 × 10 = 7,5 bar."),
    },
    {
      prompt: t("Classify each as discrete or analog: door switch, thermocouple, wafer-presence sensor, capacitance manometer.", "Klasifikasikan masing-masing sebagai diskrit atau analog: sakelar pintu, termokopel, sensor keberadaan wafer, capacitance manometer."),
      solution: t("Discrete, analog, discrete, analog.", "Diskrit, analog, diskrit, analog."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which is an actuator?", "Manakah yang merupakan aktuator?"),
      options: [t("Thermocouple", "Termokopel"), t("Solenoid valve", "Solenoid valve"), t("Proximity sensor", "Sensor proximity"), t("Pirani gauge", "Gauge Pirani")],
      correctIndex: 1,
      explanation: t("A solenoid valve turns an electrical command into a physical action.", "Solenoid valve mengubah perintah listrik menjadi tindakan fisik."),
    },
    {
      question: t("A 4–20 mA, 0–200 °C transmitter reads 20 mA. The temperature is…", "Transmitter 4–20 mA, 0–200 °C terbaca 20 mA. Suhunya…"),
      options: [t("0 °C", "0 °C"), t("100 °C", "100 °C"), t("200 °C", "200 °C"), t("Broken loop", "Loop putus")],
      correctIndex: 2,
      explanation: t("20 mA is the top of the range.", "20 mA adalah batas atas rentang."),
    },
    {
      question: t("A sensor confirming that an action happened provides…", "Sensor yang mengonfirmasi bahwa suatu tindakan terjadi memberikan…"),
      options: [t("power", "daya"), t("feedback", "umpan balik"), t("an interlock bypass", "pengabaian interlock"), t("calibration", "kalibrasi")],
      correctIndex: 1,
      explanation: t("Feedback reports the result so the controller can verify it.", "Umpan balik melaporkan hasil agar controller dapat memverifikasinya."),
    },
  ],

  summary: [
    t("Equipment runs a sense–decide–act loop with feedback.", "Peralatan menjalankan siklus rasakan–putuskan–bertindak dengan umpan balik."),
    t("Discrete sensors give ON/OFF; analog sensors give a value in a range.", "Sensor diskrit memberi ON/OFF; sensor analog memberi nilai dalam suatu rentang."),
    t("value = min + (I − 4)/16 × span for 4–20 mA signals; 0 mA = broken loop.", "nilai = min + (I − 4)/16 × span untuk sinyal 4–20 mA; 0 mA = loop putus."),
    t("Actuators: solenoid valves, motors, heaters, indicators.", "Aktuator: solenoid valve, motor, heater, indikator."),
  ],

  references: [
    { title: "Analog and Digital Signals (Electrical Instrumentation Signals)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/chpt-9/analog-and-digital-signals/", verifiedOn: VERIFIED },
    { title: "\"Ladder\" Diagrams (Ladder Logic)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/digital/chpt-6/ladder-diagrams/", verifiedOn: VERIFIED },
  ],
};
