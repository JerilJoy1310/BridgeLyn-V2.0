from .helpers import FREE, OWASP, WIKI, challenge, concept, q, res

ARDUINO = ("Arduino docs", "CC BY-SA 4.0")
RASPBERRY_PI = ("Raspberry Pi documentation", "CC BY-SA 4.0")
MICROPYTHON = ("MicroPython docs", "MIT")
FREERTOS = ("FreeRTOS", "MIT")
ZEPHYR = ("Zephyr Project docs", "Apache 2.0")
MQTT_ORG = ("MQTT.org", FREE)
MOSQUITTO = ("Eclipse Mosquitto", FREE)
AWS_DOCS = ("AWS documentation", FREE)

PATH = {
    "slug": "embedded-iot",
    "title": "Embedded Systems & IoT",
    "track": "Embedded Engineer",
    "role_keywords": ["embedded", "iot", "internet of things", "firmware", "electronics", "hardware engineer", "ece", "eee", "instrumentation"],
    "level": "intermediate",
    "hours": 28,
    "summary": "For ECE, EEE and instrumentation students: microcontrollers and embedded C, GPIO, ADC and PWM, interrupts and timers, UART, I2C and SPI, RTOS, low power and debugging, MQTT, device-to-dashboard pipelines, IoT security and over-the-air updates.",
    "modules": [
        {
            "title": "Microcontroller basics",
            "summary": "The chip, its pins and how it reacts to the world.",
            "concepts": [
                concept(
                    "embedded-microcontrollers", "Microcontrollers and embedded C", minutes=25, skills=["Embedded systems", "Embedded C"],
                    summary="A microcontroller (MCU) puts a processor, flash memory for the program, a little RAM and peripherals such as timers, GPIO and communication interfaces on one chip. Popular families include AVR (the Arduino Uno), ARM Cortex-M (STM32, and the RP2040 on the Raspberry Pi Pico) and the ESP32 with built-in Wi-Fi. Firmware is usually written in C or C++, cross-compiled on your computer and flashed onto the chip. Resources are tight, often a few kilobytes of RAM, so use fixed-size types such as uint8_t, avoid dynamic memory, and read the datasheet: it's the real manual.",
                    points=[
                        "An MCU is a CPU, flash, RAM and peripherals on one chip, often with no operating system.",
                        "Write C or C++, cross-compile and flash; MicroPython is great for quick prototypes.",
                        "Little RAM: fixed-size types (uint8_t), no malloc in loops, and the datasheet at hand.",
                    ],
                    resources=[
                        res("Microcontroller", "https://en.wikipedia.org/wiki/Microcontroller", WIKI, "article", 15),
                        res("Microcontroller documentation (Raspberry Pi Pico)", "https://www.raspberrypi.com/documentation/microcontrollers/", RASPBERRY_PI, "docs", 45),
                        res("MicroPython documentation", "https://docs.micropython.org/en/latest/", MICROPYTHON, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Where does a microcontroller keep its program?", ["In RAM only", "On a hard disk", "In on-chip flash memory", "In the cloud"], 2, "Flash keeps the firmware when the power is off."),
                        q("understand", "Why do embedded programmers use uint8_t or uint16_t instead of plain int?", ["The exact size is known, which matters with little memory and hardware registers", "They look neater", "int doesn't exist in C", "They're faster to type"], 0, "int's size varies between compilers and chips."),
                        q("apply", "You want a working sensor prototype by this evening and can optimise later. What's a sensible start?", ["Write it in assembly", "Design a custom chip", "Rent a server", "MicroPython on a Pico or ESP32, moving to C if you need to"], 3, "Prototype fast, then optimise what matters."),
                    ],
                ),
                concept(
                    "embedded-gpio-sensors", "GPIO, ADC and PWM", minutes=25, skills=["Embedded systems", "Electronics"],
                    summary="General-purpose input/output (GPIO) pins read buttons and drive LEDs and relays. An input needs a defined level, so use a pull-up or pull-down resistor (often built into the chip), and debounce mechanical buttons, which bounce for a few milliseconds. An analog-to-digital converter (ADC) turns a voltage, such as from a temperature or light sensor, into a number. Pulse-width modulation (PWM) switches a pin on and off quickly to dim an LED or set a motor's speed. Always check voltage levels: a 5 V signal on a 3.3 V pin can destroy it.",
                    points=[
                        "Inputs need pull-up or pull-down resistors, and buttons need debouncing.",
                        "An ADC turns a voltage into a number; a 10-bit ADC gives 0 to 1023.",
                        "PWM's duty cycle sets brightness or speed; respect 3.3 V and 5 V limits.",
                    ],
                    resources=[
                        res("Digital pins", "https://docs.arduino.cc/learn/microcontrollers/digital-pins/", ARDUINO, "docs", 15),
                        res("Analog input pins", "https://docs.arduino.cc/learn/microcontrollers/analog-input/", ARDUINO, "docs", 15),
                        res("Basics of PWM", "https://docs.arduino.cc/learn/microcontrollers/analog-output/", ARDUINO, "docs", 15),
                    ],
                    questions=[
                        q("recall", "What does an ADC do?", ["Turns digital numbers into sound", "Adds Wi-Fi to the chip", "Stores the program", "Turns an analog voltage into a digital number"], 3, "Analog-to-digital converters measure voltages as numbers."),
                        q("understand", "A button wired without a pull-up resistor gives random readings. Why?", ["Buttons are random", "When the button is open the input floats and picks up noise", "The ADC is broken", "GPIO pins only read analog signals"], 1, "A pull-up or pull-down holds the input at a known level."),
                        q("apply", "You need to dim an LED smoothly. What do you use?", ["PWM with a changing duty cycle", "A slower clock", "The ADC", "A bigger battery"], 0, "Switching faster than the eye can see averages the brightness."),
                    ],
                ),
                concept(
                    "embedded-interrupts-timers", "Interrupts and timers", minutes=25, skills=["Embedded systems", "Interrupts"],
                    summary="Polling means checking a pin or flag in a loop; it's simple but wastes time and can miss short events. An interrupt makes the hardware run a function, the interrupt service routine (ISR), the moment something happens, such as a pin change or a timer overflow. Keep an ISR very short: set a flag or copy a value, and do the real work in the main loop. Variables shared between an ISR and the main code must be declared volatile and read carefully. Hardware timers run regular tasks precisely, without blocking delays.",
                    points=[
                        "Interrupts react straight away; polling is simple but can miss events.",
                        "Keep ISRs short: set a flag, and do the work in the main loop.",
                        "Shared variables are volatile; use hardware timers, not blocking delays.",
                    ],
                    resources=[
                        res("Interrupt", "https://en.wikipedia.org/wiki/Interrupt", WIKI, "article", 20),
                        res("Interrupt handler", "https://en.wikipedia.org/wiki/Interrupt_handler", WIKI, "article", 15),
                        res("volatile (computer programming)", "https://en.wikipedia.org/wiki/Volatile_(computer_programming)", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What is an ISR?", ["An internet service", "The function the hardware runs when an interrupt fires", "A type of sensor", "A memory chip"], 1, "The interrupt service routine handles the event."),
                        q("understand", "Why must an ISR be short?", ["Long ISRs aren't valid C", "ISRs have no memory", "While it runs, other interrupts and the main code wait, so events get missed", "Short ISRs use more power"], 2, "Long handlers delay everything else."),
                        q("apply", "A flag set in an ISR is never seen by the main loop once optimisation is turned on. What's the likely fix?", ["Add more RAM", "Use a longer delay", "Remove the ISR", "Declare the flag volatile"], 3, "volatile stops the compiler caching the value in a register."),
                    ],
                ),
            ],
            "challenge": challenge(
                "smart-room-monitor", "Build a smart room monitor", minutes=180, skills=["Embedded systems", "Electronics", "Interrupts"],
                brief="On a real board or in the free Wokwi simulator, build a device that reads a temperature or light sensor through the ADC, dims an LED with PWM based on the reading and switches modes with a debounced button handled by an interrupt.",
                checklist=["Sensor read through the ADC and converted to real units", "LED brightness controlled with PWM", "A debounced button handled by an interrupt with a short ISR", "A wiring diagram or simulator link, code on GitHub and a short demo video"],
            ),
        },
        {
            "title": "Talking to the world",
            "summary": "Buses, multitasking with an RTOS, power and debugging.",
            "concepts": [
                concept(
                    "embedded-protocols", "UART, I2C and SPI", minutes=25, skills=["Embedded systems", "Communication protocols"],
                    summary="Chips talk to each other over serial buses. UART uses two wires (TX and RX) and an agreed baud rate, which makes it ideal for debug logs and modules such as GPS. I2C uses two shared wires (SDA and SCL) to connect many devices, each with its own address, at moderate speed, and it's common for sensors and small displays. SPI uses a clock, two data lines and a chip-select line per device, runs much faster, and suits displays, SD cards and flash memory. When communication fails, a logic analyser shows what's really on the wires.",
                    points=[
                        "UART: TX and RX with matching baud rates; good for logs and modules.",
                        "I2C: two wires, many addressed devices, moderate speed.",
                        "SPI: clock, MOSI, MISO and chip select; fast, for displays and flash.",
                    ],
                    resources=[
                        res("UART", "https://docs.arduino.cc/learn/communication/uart/", ARDUINO, "docs", 15),
                        res("Inter-integrated circuit (I2C) protocol", "https://docs.arduino.cc/learn/communication/wire/", ARDUINO, "docs", 20),
                        res("Serial peripheral interface (SPI)", "https://docs.arduino.cc/learn/communication/spi/", ARDUINO, "docs", 20),
                    ],
                    questions=[
                        q("recall", "How many signal wires does I2C use?", ["One", "Two: SDA and SCL", "Four", "Eight"], 1, "I2C shares a data line and a clock line between devices."),
                        q("understand", "Two I2C sensors with the same fixed address are on one bus. What goes wrong?", ["They draw too much power", "I2C allows only one device", "They overheat", "The controller can't tell which one should answer"], 3, "Addresses must be unique on a bus, or one needs a different address or bus."),
                        q("apply", "You need to send data to a colour display quickly. Which bus fits best?", ["SPI", "UART at 9600 baud", "I2C at standard speed", "Toggling a GPIO pin"], 0, "SPI is the fastest of the three."),
                    ],
                ),
                concept(
                    "embedded-rtos", "Real-time operating systems", minutes=25, skills=["RTOS", "Embedded systems"],
                    summary="A simple 'super loop' works until a device has to juggle several jobs with deadlines. A real-time operating system (RTOS) such as FreeRTOS or Zephyr splits the work into tasks with priorities, and the scheduler always runs the highest-priority task that's ready. Tasks pass data through queues and protect shared resources with mutexes. Real-time means predictable timing, not raw speed: every deadline must be met. Watch out for priority inversion and stack overflows, and keep each task's job small and clear.",
                    points=[
                        "Tasks with priorities; the scheduler runs the most urgent task that's ready.",
                        "Queues carry data between tasks; mutexes protect shared resources.",
                        "Real-time means predictable deadlines; beware priority inversion and stack overflow.",
                    ],
                    resources=[
                        res("Real-time operating system", "https://en.wikipedia.org/wiki/Real-time_operating_system", WIKI, "article", 15),
                        res("FreeRTOS beginner's guide", "https://www.freertos.org/Documentation/01-FreeRTOS-quick-start/01-Beginners-guide/00-Overview", FREERTOS, "docs", 40),
                        res("Getting started with Zephyr", "https://docs.zephyrproject.org/latest/develop/getting_started/index.html", ZEPHYR, "docs", 45),
                    ],
                    questions=[
                        q("recall", "What does an RTOS scheduler do?", ["Downloads updates", "Decides which task runs next, usually the highest-priority ready task", "Measures temperature", "Compiles the code"], 1, "The scheduler shares the CPU by priority."),
                        q("understand", "What does 'real-time' mean in an RTOS?", ["Very fast", "Connected to the internet", "Showing the current time", "Timing is predictable, so deadlines are met every time"], 3, "Real-time is about guarantees, not speed."),
                        q("apply", "Two tasks print to the same UART and their messages get jumbled. What fixes it?", ["Give both tasks the same priority", "Add delays", "Protect the UART with a mutex, or send all messages to one logging task through a queue", "Delete one task"], 2, "Serialise access to the shared resource."),
                    ],
                ),
                concept(
                    "embedded-power-debug", "Low power and debugging", minutes=20, skills=["Embedded systems", "Debugging"],
                    summary="Battery-powered devices spend most of their time asleep: wake on a timer or interrupt, do the work quickly, and go back to deep sleep, with radios and sensors switched off when they aren't needed. Measure the current instead of guessing. For debugging, start with serial logs, then use a hardware debugger over SWD or JTAG to set breakpoints and inspect memory on the running chip. A multimeter checks voltages and continuity, and a logic analyser or oscilloscope shows what the signals are actually doing.",
                    points=[
                        "Sleep most of the time: wake, work, sleep, with unused peripherals off.",
                        "Serial logs first, then an SWD or JTAG debugger for breakpoints and memory.",
                        "A multimeter for voltages; a logic analyser or oscilloscope for signals.",
                    ],
                    resources=[
                        res("Low power design", "https://docs.arduino.cc/learn/electronics/low-power/", ARDUINO, "docs", 20),
                        res("JTAG", "https://en.wikipedia.org/wiki/JTAG", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which interface lets a hardware debugger set breakpoints on an ARM microcontroller?", ["HDMI", "SWD or JTAG", "USB audio", "VGA"], 1, "SWD and JTAG give the debugger access to the core."),
                        q("understand", "Why does deep sleep extend battery life so much?", ["It recharges the battery", "Sleep makes the code smaller", "The chip draws far less current asleep than awake, and it sleeps most of the time", "It disconnects the battery"], 2, "Average current is what drains a battery."),
                        q("apply", "An I2C sensor returns nothing. What's a good first hardware check?", ["Check power, ground and pull-ups with a multimeter, then watch SDA and SCL on a logic analyser", "Replace the microcontroller", "Rewrite the firmware in another language", "Raise the UART baud rate"], 0, "Rule out wiring and signals before blaming the code."),
                    ],
                ),
            ],
            "challenge": challenge(
                "rtos-sensor-node", "Build a multitasking sensor node", minutes=240, skills=["RTOS", "Communication protocols", "Embedded systems"],
                brief="Using FreeRTOS, Zephyr or ESP-IDF on an ESP32, Pico or STM32 board (or in Wokwi), build a node with separate tasks for reading an I2C sensor, updating a display and logging over UART. Pass data between tasks with a queue, and sleep between readings.",
                checklist=["At least three tasks with sensible priorities", "Data passed through a queue, and shared hardware protected by a mutex", "Sleep between readings, with the current measured or estimated", "Code, wiring and a short write-up of one bug you debugged"],
            ),
        },
        {
            "title": "Connected devices (IoT)",
            "summary": "Get data off the device, onto a dashboard, and keep it all secure.",
            "concepts": [
                concept(
                    "iot-networking-mqtt", "IoT networking and MQTT", minutes=25, skills=["IoT", "MQTT"],
                    summary="Connected devices choose a radio by range, power and data rate: Wi-Fi for mains-powered devices at home or work, Bluetooth Low Energy for short range with phones, and LoRaWAN or NB-IoT for kilometres of range at tiny data rates on batteries. MQTT is the most common messaging protocol: devices publish messages to topics (campus/lab1/temperature) on a broker, and every subscriber to that topic receives them. Quality-of-service levels 0, 1 and 2 trade speed for delivery guarantees, while retained and 'last will' messages tell newcomers the latest value and whether a device has dropped off.",
                    points=[
                        "Pick the radio by range, power and data rate: Wi-Fi, BLE, LoRaWAN or NB-IoT.",
                        "MQTT: devices publish to topics on a broker, and subscribers receive them.",
                        "QoS 0, 1 and 2 trade speed for delivery; retained and last-will messages report state.",
                    ],
                    resources=[
                        res("MQTT: the standard for IoT messaging", "https://mqtt.org/", MQTT_ORG, "article", 15),
                        res("Mosquitto documentation", "https://mosquitto.org/documentation/", MOSQUITTO, "docs", 30),
                        res("MQTT", "https://en.wikipedia.org/wiki/MQTT", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "In MQTT, what sits between publishers and subscribers?", ["A router", "A compiler", "A broker", "A database"], 2, "The broker receives messages and passes them to subscribers."),
                        q("understand", "Why does publish/subscribe suit many sensors and many dashboards?", ["Senders and receivers don't need to know about each other; the broker routes by topic", "It's encrypted by default", "It needs no network", "It uses less code than C"], 0, "Topics decouple who produces data from who uses it."),
                        q("apply", "A soil sensor must report every hour for two years on one battery, 3 km from the nearest gateway. Which radio fits best?", ["Wi-Fi", "Bluetooth Low Energy", "Ethernet", "LoRaWAN"], 3, "LoRaWAN is built for long range and very low power."),
                    ],
                ),
                concept(
                    "iot-cloud-dashboards", "From device to dashboard", minutes=20, skills=["IoT", "Cloud computing"],
                    summary="IoT data flows from devices to a broker or IoT hub, into storage, and on to dashboards and alerts. Every reading needs a device ID, a timestamp in UTC from a reliable clock, the value and its unit, stored in a time-series database or a regular database with good indexes. Dashboards show trends, and alerts fire on thresholds and on silence, such as no reading for fifteen minutes. Cloud IoT services also keep each device's reported and desired state, so a command reaches a device even if it was offline when you sent it.",
                    points=[
                        "Device → broker or hub → storage → dashboards and alerts.",
                        "Every reading carries a device ID, a UTC timestamp, the value and its unit.",
                        "Alert on thresholds and on silence; track reported and desired device state.",
                    ],
                    resources=[
                        res("What is AWS IoT?", "https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html", AWS_DOCS, "docs", 20),
                        res("Time series database", "https://en.wikipedia.org/wiki/Time_series_database", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which details should every sensor reading carry?", ["Only the value", "The user's password", "The device ID, a UTC timestamp, the value and its unit", "The firmware's source code"], 2, "Without them, readings can't be compared or trusted."),
                        q("understand", "Why alert when a device goes quiet, not only when values go out of range?", ["Silence can mean a flat battery, a broken device or a network fault, which threshold alerts never catch", "Quiet devices use more power", "Dashboards need more data", "MQTT requires it"], 0, "No data is a signal too."),
                        q("apply", "You need to change the reporting interval on devices that are sometimes offline. What's the best mechanism?", ["Email each device", "Re-flash every device by hand", "Restart the broker", "Set the desired state in the device shadow or twin, which devices apply when they reconnect"], 3, "Desired state waits for the device instead of failing."),
                    ],
                ),
                concept(
                    "iot-security-ota", "IoT security and over-the-air updates", minutes=25, skills=["IoT security", "Embedded systems"],
                    summary="Insecure IoT devices end up in botnets, as the Mirai attacks showed, so build security in from day one. Never ship a shared default password: give each device unique credentials or a certificate. Encrypt traffic with TLS, keep keys in secure hardware where the chip offers it, and disable debug ports and unused services in production. Over-the-air (OTA) updates let you fix vulnerabilities after devices ship: sign every firmware image, verify the signature before installing (secure boot), and keep a fallback image so a failed update can't brick the device.",
                    points=[
                        "Unique credentials for every device; never a shared default password.",
                        "TLS for traffic, keys in secure hardware, debug ports off in production.",
                        "Signed OTA updates, verified before install, with a fallback image.",
                    ],
                    resources=[
                        res("OWASP Internet of Things project", "https://owasp.org/www-project-internet-of-things/", OWASP, "docs", 20),
                        res("Over-the-air update", "https://en.wikipedia.org/wiki/Over-the-air_update", WIKI, "article", 15),
                        res("Mirai (malware)", "https://en.wikipedia.org/wiki/Mirai_(malware)", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Why are shared default passwords dangerous on IoT devices?", ["They're hard to type", "Attackers try known defaults at scale and take devices over", "They use more power", "They slow MQTT down"], 1, "Botnets like Mirai spread by trying factory defaults."),
                        q("understand", "Why must firmware updates be signed and verified?", ["Signing makes them smaller", "Signed updates flash faster", "Otherwise an attacker could push malicious firmware to every device", "App stores require it"], 2, "Only firmware signed by you should ever run."),
                        q("apply", "An OTA update fails halfway on some devices. Which design stops them from being bricked?", ["A/B partitions or a bootloader that falls back to the last good image", "Never updating", "Only very small updates", "Switching devices off during updates"], 0, "Keep a known-good image until the new one is verified."),
                    ],
                ),
            ],
            "challenge": challenge(
                "secure-iot-telemetry", "Build a secure IoT telemetry system", minutes=300, skills=["IoT", "MQTT", "IoT security"],
                brief="Connect your sensor node to an MQTT broker (a local Mosquitto, the public test broker for experiments only, or a cloud IoT free tier), send readings with timestamps and units, show them on a dashboard with an alert for missing data, and document how your design handles credentials, encryption and firmware updates.",
                checklist=["Readings published to sensible MQTT topics with device ID, UTC timestamp and unit", "A dashboard plus alerts for out-of-range values and for silence", "Unique credentials and TLS, or a clear plan for them if your free tier blocks it", "A one-page note on security and over-the-air updates"],
            ),
        },
    ],
}
