ROBOT COMMAND TEXT FILES

Each .txt file is one command block:
  - The filename (without .txt) is shown as the block name.
  - The file contents are inserted into the Arduino sketch exactly as written.

Drive Forward and Drive Backward accept a duration in milliseconds. Their
number field in the command block updates forward(durationMs) or
backward(durationMs) in the generated sketch. Those functions use millis()
and turn the motor outputs off when the selected interval ends.

To add a command:
  1. Create a .txt file in this folder. For example: Spin Around.txt
  2. Put the C++ snippet for that command in the file. For example:
       robotSpin(360);
  3. Add the filename to the "commands" list in commands.json.

Starter Code.txt is the required base sketch. Keep the marker
// COMMAND_BLOCKS_HERE inside the part of the sketch where command blocks
should be inserted. The page replaces that marker with the chosen commands.
Keep the sig1, sig2, sig3, and sig4 variable declarations in the starter code.
The Robot Studio pin setup block updates those variables and allows distinct
pin numbers from 0 through 10.

Open the website with start-website.bat (or serve this project over HTTP). The
browser needs HTTP access to load text files; opening pages/robot.html directly
as a file does not let it read the command folder.

The included command snippets and starter sketch are examples. Replace them
with the exact commands and setup required by the class robot.
