const { spawn } = require('child_process');
const path = require('path');

// 启动Electron应用
spawn(
  path.join(__dirname, 'node_modules', '.bin', 'electron.cmd'),
  ['.'],
  { stdio: 'inherit' }
);