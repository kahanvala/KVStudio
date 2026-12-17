import subprocess
import time

exe_path = r"D:\KV House\VEX Gen\release\win-unpacked\KV Studio (By Kahan Vala).exe"
p = subprocess.Popen([exe_path], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
print("Started PID:", p.pid)
time.sleep(2)
poll = p.poll()
print("Poll status after 2s:", poll)
if poll is not None:
    stdout, stderr = p.communicate()
    print("STDOUT:", stdout.decode(errors='ignore'))
    print("STDERR:", stderr.decode(errors='ignore'))
else:
    print("Process is actively running!")
