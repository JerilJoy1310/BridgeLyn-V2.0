from .helpers import CARPENTRIES, challenge, concept, q, res

TLCL = ("The Linux Command Line (William Shotts)", "CC BY-NC-ND 3.0")
LINUXCOMMAND = ("LinuxCommand.org (William Shotts)", "CC BY-NC-ND 3.0")
ARCHWIKI = ("ArchWiki", "GFDL 1.3")
GNU_BASH = ("GNU Bash manual", "GFDL")

PATH = {
    "slug": "linux-administration",
    "title": "Linux System Administration",
    "track": "Linux Administrator",
    "role_keywords": ["linux", "system administrator", "sysadmin", "unix", "system engineer", "noc engineer", "rhel"],
    "level": "beginner",
    "hours": 22,
    "summary": "Run Linux servers with confidence: the shell and filesystem, users and permissions, pipes and text tools, processes and systemd, packages and updates, networking and SSH, Bash scripting, logs and troubleshooting, scheduled jobs and backups.",
    "modules": [
        {
            "title": "Working in the shell",
            "summary": "Find your way around, control who can do what and process text.",
            "concepts": [
                concept(
                    "linux-shell-files", "The shell and the filesystem", minutes=20, skills=["Linux", "Command line"],
                    summary="Linux keeps everything in one tree that starts at /: programs in /usr/bin, configuration in /etc, logs in /var/log, users' files in /home and temporary files in /tmp. In the shell you move with cd, list with ls -l, and create, copy, move and remove with mkdir, cp, mv and rm. There's no recycle bin, so rm is permanent: check the path before you press Enter. When you're unsure, man <command> and <command> --help explain the options.",
                    points=[
                        "One tree from /: /etc for config, /var/log for logs, /home for users.",
                        "pwd, cd, ls -l, mkdir, cp, mv and rm cover most daily work; rm is permanent.",
                        "man and --help explain any command; Tab completes names and saves typos.",
                    ],
                    resources=[
                        res("Learning the shell", "https://linuxcommand.org/lc3_learning_the_shell.php", LINUXCOMMAND, "course", 120),
                        res("The Unix shell", "https://swcarpentry.github.io/shell-novice/", CARPENTRIES, "course", 240),
                        res("The Linux Command Line (free book)", "https://linuxcommand.org/tlcl.php", TLCL, "book", 600),
                    ],
                    questions=[
                        q("recall", "Where does Linux usually keep system configuration files?", ["/home", "/etc", "/tmp", "/bin"], 1, "/etc holds system-wide configuration."),
                        q("understand", "Why should you double-check before running rm -r on a path?", ["rm is slow", "Linux has no recycle bin, so the files are gone for good", "rm needs internet access", "It only works as root"], 1, "Deleted files can't be restored without a backup."),
                        q("apply", "You've forgotten which option of ls shows file sizes in KB and MB. What's the quickest way to find out?", ["Reinstall Linux", "Guess until it works", "Search your email", "Run man ls or ls --help"], 3, "The manual is always on the machine."),
                    ],
                ),
                concept(
                    "linux-permissions-users", "Users, groups and permissions", minutes=25, skills=["Linux", "Permissions"],
                    summary="Every file has an owner, a group and three sets of permissions (read, write and execute) for the owner, the group and everyone else; ls -l shows them as, for example, -rwxr-x---. chmod changes permissions, either with letters (chmod g+w file) or numbers (chmod 640 file), and chown changes the owner. Users get extra power through sudo rather than by logging in as root, and every service should run as its own unprivileged user. Never 'fix' a permission problem with chmod 777: it lets anyone change the file.",
                    points=[
                        "Owner, group, others × read, write, execute; ls -l shows them.",
                        "chmod changes permissions (640 means rw-r-----); chown changes the owner.",
                        "Use sudo, not a root login; run services as their own users; never chmod 777.",
                    ],
                    resources=[
                        res("File permissions and attributes", "https://wiki.archlinux.org/title/File_permissions_and_attributes", ARCHWIKI, "docs", 25),
                        res("Users and groups", "https://wiki.archlinux.org/title/Users_and_groups", ARCHWIKI, "docs", 20),
                        res("Permissions (Learning the shell)", "https://linuxcommand.org/lc3_lts0090.php", LINUXCOMMAND, "article", 20),
                    ],
                    questions=[
                        q("recall", "What does chmod 640 give the owner, the group and others?", ["Owner read and write, group read, others nothing", "Everyone full access", "Owner execute only", "Group write, others read"], 0, "6 is read and write, 4 is read, 0 is nothing."),
                        q("understand", "Why is chmod 777 a bad fix for 'permission denied'?", ["It's slower", "It lets every user on the system change or replace the file", "It deletes the file", "It only works on directories"], 1, "Fix the owner or group instead of opening the file to everyone."),
                        q("apply", "A web app must read its config file, but other users mustn't. What's the right setup?", ["chmod 777 on the file", "Make the file owned by the app's user, readable only by it (for example 600 or 640)", "Run the app as root", "Store the config in /tmp"], 1, "Grant exactly the access needed, to exactly who needs it."),
                    ],
                ),
                concept(
                    "linux-text-pipes", "Pipes, redirection and text tools", minutes=25, skills=["Linux", "Command line"],
                    summary="Linux tools do one job each and combine through pipes: the output of one command becomes the input of the next. > sends output to a file (overwriting it), >> appends, < reads a file as input and 2> captures errors. grep finds lines that match, sort and uniq -c count, cut and awk pull out columns, sed edits text in a stream, and find searches for files by name, size or age. A single pipeline such as grep 'ERROR' app.log | sort | uniq -c | sort -rn answers questions that would take a long script elsewhere.",
                    points=[
                        "| pipes output to the next command; > overwrites, >> appends, 2> captures errors.",
                        "grep filters lines; sort, uniq -c, cut and awk summarise; sed edits.",
                        "find locates files by name, size or age, for example find /var/log -mtime -1.",
                    ],
                    resources=[
                        res("Pipes and filters", "https://swcarpentry.github.io/shell-novice/04-pipefilter.html", CARPENTRIES, "course", 30),
                        res("I/O redirection (Learning the shell)", "https://linuxcommand.org/lc3_lts0070.php", LINUXCOMMAND, "article", 20),
                    ],
                    questions=[
                        q("recall", "What does >> do?", ["Overwrites a file", "Appends output to the end of a file", "Deletes a file", "Runs a command as root"], 1, "> replaces the file's contents; >> adds to them."),
                        q("understand", "Why does grep 'ERROR' app.log | wc -l count errors without writing a script?", ["grep and wc are one program", "The pipe feeds grep's matching lines straight into wc, which counts them", "wc reads the log on its own", "It uses the internet"], 1, "Small tools combined with pipes do the work together."),
                        q("apply", "Which command lists the ten IP addresses that appear most often in access.log (first column)?", ["cat access.log", "awk '{print $1}' access.log | sort | uniq -c | sort -rn | head", "grep access.log | ls", "rm access.log"], 1, "Extract the column, count unique values, sort by count and keep the top ten."),
                    ],
                ),
            ],
            "challenge": challenge(
                "shell-log-detective", "Investigate a server log with the shell", minutes=120, skills=["Linux", "Command line", "Permissions"],
                brief="Using a public sample web-server log (or one you generate), answer ten questions with shell pipelines only, such as the busiest hour, the top IP addresses and the most common errors. Store your scripts in a folder with sensible permissions and play the first levels of OverTheWire Bandit.",
                checklist=["Ten questions, each answered with a one-line pipeline", "Pipelines use grep, sort, uniq, cut or awk, and redirection", "Your files are owned by you and not world-writable", "Bandit levels 0 to 5 completed, with notes on what you learned"],
            ),
        },
        {
            "title": "Running a system",
            "summary": "Processes, services, packages, networks and secure remote access.",
            "concepts": [
                concept(
                    "linux-processes-services", "Processes, services and systemd", minutes=25, skills=["Linux", "systemd"],
                    summary="Every running program is a process with an ID (PID). ps aux lists them, top or htop shows what's using CPU and memory, and kill sends a signal: SIGTERM politely asks a process to stop, and SIGKILL (kill -9) forces it, with no chance to clean up. Most modern distributions use systemd to manage services: systemctl start, stop, restart, status and enable control them, and journalctl -u <service> shows their logs. A unit file describes how a service starts, which user it runs as and whether it restarts after a crash.",
                    points=[
                        "ps, top or htop show processes; kill sends signals (TERM first, KILL last).",
                        "systemctl controls services: start, stop, restart, status and enable at boot.",
                        "journalctl -u name shows a service's logs; unit files set user and restart policy.",
                    ],
                    resources=[
                        res("systemd", "https://wiki.archlinux.org/title/Systemd", ARCHWIKI, "docs", 30),
                        res("systemd journal", "https://wiki.archlinux.org/title/Systemd/Journal", ARCHWIKI, "docs", 20),
                        res("Processes (Learning the shell)", "https://linuxcommand.org/lc3_lts0100.php", LINUXCOMMAND, "article", 20),
                    ],
                    questions=[
                        q("recall", "Which command shows whether the nginx service is running?", ["systemctl status nginx", "ls nginx", "cat nginx", "chmod nginx"], 0, "systemctl status shows the state and recent log lines."),
                        q("understand", "Why try kill (SIGTERM) before kill -9 (SIGKILL)?", ["SIGKILL is slower", "SIGTERM lets the program finish writes and clean up; SIGKILL stops it instantly", "SIGTERM restarts the computer", "SIGKILL only works on Windows"], 1, "Forced stops can leave half-written files and locks."),
                        q("apply", "Your app must start at boot and restart if it crashes. What do you write?", ["A note on the desktop", "A cron job every second", "A systemd unit with Restart=on-failure, enabled with systemctl enable", "A line in /etc/passwd"], 2, "systemd handles boot start-up and automatic restarts."),
                    ],
                ),
                concept(
                    "linux-packages-updates", "Packages and updates", minutes=20, skills=["Linux", "Package management"],
                    summary="Linux installs software from signed package repositories with a package manager: apt on Debian and Ubuntu, dnf on Fedora, RHEL and Rocky Linux. Install from the official repositories when you can, because they handle dependencies and security updates for you. Apply security updates promptly, using unattended upgrades for security patches on servers, and plan reboots for kernel updates. Avoid piping scripts from the internet straight into a root shell; read them first, or use a package.",
                    points=[
                        "apt (Debian, Ubuntu) and dnf (Fedora, RHEL) install signed packages with dependencies.",
                        "Patch promptly; automate security updates and plan reboots for kernels.",
                        "Prefer official repositories; never pipe unknown scripts into a root shell.",
                    ],
                    resources=[
                        res("Debian package management (Debian Reference, chapter 2)", "https://www.debian.org/doc/manuals/debian-reference/ch02.en.html", ("Debian Reference", "GPL-2.0"), "book", 45),
                        res("Ubuntu Server documentation", "https://documentation.ubuntu.com/server/", ("Ubuntu documentation", "CC BY-SA 3.0"), "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which package manager does Ubuntu use?", ["dnf", "apt", "brew", "pip"], 1, "Debian and Ubuntu use apt."),
                        q("understand", "Why install from official repositories instead of random downloads?", ["They're always newer", "Packages are signed and receive security updates through the normal update process", "Downloads are illegal", "Repositories are faster to type"], 1, "Signed repositories give you trust and an update path."),
                        q("apply", "A critical OpenSSL vulnerability is announced. What do you do on your servers?", ["Wait for the next major release", "Uninstall OpenSSL", "Turn off the firewall", "Apply the security update from the repositories and restart the services that use it"], 3, "Patch, then restart whatever loaded the old library."),
                    ],
                ),
                concept(
                    "linux-networking-ssh", "Networking, SSH and firewalls", minutes=25, skills=["Linux", "Networking", "SSH"],
                    summary="ip addr shows a machine's addresses, ip route shows where traffic goes, and ss -tulpn lists the ports services are listening on. ping and curl test reachability and HTTP, and dig tests DNS. You manage servers remotely with SSH: log in with a key pair instead of a password, disable password and root logins, and keep the private key only on your own machine. A host firewall such as ufw or firewalld should allow only the ports you actually serve, such as 22, 80 and 443.",
                    points=[
                        "ip addr, ip route and ss -tulpn show addresses, routes and listening ports.",
                        "Test with ping, curl and dig; check DNS before blaming the app.",
                        "SSH with keys only, no root or password logins; firewall everything you don't serve.",
                    ],
                    resources=[
                        res("Network configuration", "https://wiki.archlinux.org/title/Network_configuration", ARCHWIKI, "docs", 25),
                        res("OpenSSH", "https://wiki.archlinux.org/title/OpenSSH", ARCHWIKI, "docs", 25),
                        res("Uncomplicated Firewall", "https://wiki.archlinux.org/title/Uncomplicated_Firewall", ARCHWIKI, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which command lists the ports that services are listening on?", ["ss -tulpn", "ls -l", "chmod +x", "df -h"], 0, "ss shows sockets, with the processes that own them."),
                        q("understand", "Why use SSH keys instead of passwords?", ["Keys are shorter", "Keys can't be guessed by brute force the way passwords can", "Passwords don't work over SSH", "Keys make the connection faster"], 1, "A strong key pair resists the constant password-guessing bots."),
                        q("apply", "A new web server should be reachable only for SSH and HTTPS. What firewall rules fit?", ["Allow all ports", "Allow port 22 and port 443, and deny everything else", "Allow port 3306 to everyone", "Turn the firewall off"], 1, "Default deny, then open only what you serve."),
                    ],
                ),
            ],
            "challenge": challenge(
                "harden-a-linux-server", "Set up and harden a Linux server", minutes=180, skills=["Linux", "SSH", "systemd", "Networking"],
                brief="On a free cloud VM, a local virtual machine or a Killercoda scenario, set up a server: key-only SSH, a non-root admin user with sudo, a firewall allowing only the needed ports, automatic security updates and a small app running as its own user under systemd.",
                checklist=["Password and root SSH logins disabled; key login works", "Firewall allows only the needed ports", "Automatic security updates turned on", "The app runs under systemd as its own user and restarts on failure"],
            ),
        },
        {
            "title": "Automation and troubleshooting",
            "summary": "Script the routine, fix what breaks and never lose data.",
            "concepts": [
                concept(
                    "bash-scripting", "Bash scripting", minutes=25, skills=["Bash", "Automation"],
                    summary="A Bash script saves a sequence of commands you'd otherwise type by hand. Start with #!/usr/bin/env bash and set -euo pipefail, so the script stops on errors, unset variables and failed pipes instead of carrying on. Use variables, if and case for decisions, for and while loops for repetition and functions to organise the code. Always quote variables (\"$file\") so spaces in names don't break things, check exit codes, and run ShellCheck to catch common mistakes.",
                    points=[
                        "Begin with #!/usr/bin/env bash and set -euo pipefail.",
                        "Quote variables, check exit codes and keep logic in functions.",
                        "ShellCheck finds common mistakes before they bite.",
                    ],
                    resources=[
                        res("Writing shell scripts", "https://linuxcommand.org/lc3_writing_shell_scripts.php", LINUXCOMMAND, "course", 120),
                        res("Bash reference manual", "https://www.gnu.org/software/bash/manual/bash.html", GNU_BASH, "docs", 60),
                        res("ShellCheck", "https://www.shellcheck.net/", ("ShellCheck", "GPL-3.0"), "tool", 5),
                    ],
                    questions=[
                        q("recall", "What does set -e do in a Bash script?", ["Prints every variable", "Stops the script when a command fails", "Makes the script faster", "Enables colours"], 1, "Without it, a script carries on after a failure."),
                        q("understand", "Why write \"$file\" in quotes instead of $file?", ["Quotes make it run faster", "Without quotes, a name with spaces splits into several arguments", "Bash requires quotes everywhere", "Quotes hide the value"], 1, "Quoting keeps each value as one argument."),
                        q("apply", "You run the same five commands every morning to check disk, memory and services. What should you do?", ["Keep typing them", "Put them in a script with set -euo pipefail and run it, or schedule it", "Write them on paper", "Ask a colleague to do it"], 1, "Automate the routine so it's fast and consistent."),
                    ],
                ),
                concept(
                    "linux-logs-troubleshooting", "Logs and troubleshooting", minutes=25, skills=["Linux", "Troubleshooting"],
                    summary="Troubleshoot methodically instead of guessing. Read the error and the logs first, with journalctl -u <service> or the files in /var/log. Then check resources: df -h for full disks (the most common cause of mystery failures), free -h for memory, top for CPU and load, and ss for ports. Change one thing at a time, note what you tried and confirm the fix. Afterwards, write down the cause and add a check or alert so it doesn't happen again.",
                    points=[
                        "Logs first: journalctl -u service, /var/log, and the app's own logs.",
                        "Check resources: df -h (disk), free -h (memory), top (CPU), ss (ports).",
                        "One change at a time; record what you did and add a check afterwards.",
                    ],
                    resources=[
                        res("systemd journal", "https://wiki.archlinux.org/title/Systemd/Journal", ARCHWIKI, "docs", 20),
                        res("The Linux Command Line (free book)", "https://linuxcommand.org/tlcl.php", TLCL, "book", 60),
                    ],
                    questions=[
                        q("recall", "Which command shows how full each disk is?", ["df -h", "ls -a", "top -d", "ping"], 0, "df reports free and used space per filesystem."),
                        q("understand", "Why change one thing at a time while troubleshooting?", ["It's faster", "If something improves or breaks, you know which change caused it", "Linux only allows one change", "It saves disk space"], 1, "Several changes at once hide the real cause."),
                        q("apply", "A database refuses to start after running fine for months, and its log says 'No space left on device'. What do you check first?", ["The CPU temperature", "Disk usage with df -h, then find what's filling it with du", "The keyboard", "The DNS settings"], 1, "The log points at the disk, so confirm it and find the culprit."),
                    ],
                ),
                concept(
                    "linux-cron-backups", "Scheduled jobs and backups", minutes=20, skills=["Linux", "Backups"],
                    summary="cron and systemd timers run jobs on a schedule: a crontab line such as 0 2 * * * runs a job at 2 a.m. every day. Log every scheduled job's output somewhere you'll see it, because silent failures are common. Back up using the 3-2-1 rule: three copies of your data, on two kinds of storage, with one off-site. rsync copies only what changed, and database dumps need their own tools. A backup isn't real until you've restored it, so test restores on a schedule too.",
                    points=[
                        "cron or systemd timers schedule jobs; log their output so failures are visible.",
                        "3-2-1: three copies, two kinds of storage, one off-site.",
                        "Use rsync for files and dump tools for databases; test restores regularly.",
                    ],
                    resources=[
                        res("cron", "https://wiki.archlinux.org/title/Cron", ARCHWIKI, "docs", 20),
                        res("rsync", "https://wiki.archlinux.org/title/Rsync", ARCHWIKI, "docs", 20),
                        res("systemd timers", "https://wiki.archlinux.org/title/Systemd/Timers", ARCHWIKI, "docs", 15),
                    ],
                    questions=[
                        q("recall", "What does the cron schedule 0 2 * * * mean?", ["Every two minutes", "At 2 a.m. every day", "On the 2nd of every month", "Every Sunday"], 1, "The fields are minute, hour, day of month, month and day of week."),
                        q("understand", "What does the 3-2-1 backup rule protect against?", ["Slow disks", "Losing every copy to one failure, such as a disk crash, ransomware or a fire", "Typos in scripts", "High electricity bills"], 1, "Copies in different places on different media survive different disasters."),
                        q("apply", "Your nightly backup job has run for months, but nobody has checked it. What do you do first?", ["Restore a recent backup to a test machine and verify the data", "Delete old backups", "Add another backup job", "Nothing"], 0, "Only a tested restore proves the backups work."),
                    ],
                ),
            ],
            "challenge": challenge(
                "automate-server-care", "Automate the care of a server", minutes=180, skills=["Bash", "Automation", "Backups", "Troubleshooting"],
                brief="Write a Bash health-check script (disk, memory, failing services and recent errors in the logs) that passes ShellCheck, schedule it with cron or a systemd timer, and set up a nightly backup with rsync or a database dump. Then simulate a full disk, troubleshoot it, and restore from your backup.",
                checklist=["A health-check script with set -euo pipefail that passes ShellCheck", "Scheduled runs with output logged where you'll see it", "Backups following 3-2-1 as far as you can", "A written note of the disk problem you fixed and a successful restore"],
            ),
        },
    ],
}
