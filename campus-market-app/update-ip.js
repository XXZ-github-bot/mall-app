const os = require('os');
const fs = require('fs');
const path = require('path');

/**
 * 智能获取局域网 IPv4 地址
 */
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  let fallbackIP = 'localhost';
  const allFoundIPs = [];

  // 1. 收集所有可能的局域网 IPv4
  for (let devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && !alias.internal) {
        const info = { name: devName, address: alias.address };
        allFoundIPs.push(info);
        
        // ⭐ 优先级逻辑：如果网卡名包含以下关键词，极大概率是真实的 Wi-Fi
        const name = devName.toLowerCase();
        if (name.includes('wlan') || name.includes('wi-fi') || name.includes('wifi') || name.includes('ethernet')) {
          return alias.address; 
        }
        fallbackIP = alias.address;
      }
    }
  }

  // 2. 如果没找到带关键词的，输出找到的所有内容供调试
  if (allFoundIPs.length > 0) {
    console.log('\n🔍 检测到多个网卡，请确认正确地址：');
    allFoundIPs.forEach(item => console.log(`   - ${item.name}: ${item.address}`));
    return fallbackIP;
  }

  return 'localhost';
}

const ip = getLocalIP();
const envPath = path.join(__dirname, '.env');

// ⭐ 这里的端口请根据你的后端 main.ts 实际配置修改（3000 或 3001）
const apiPort = 3001; 
const envContent = `EXPO_PUBLIC_API_URL=http://${ip}:${apiPort}`;

try {
  fs.writeFileSync(envPath, envContent);
  console.log('\n' + '='.repeat(40));
  console.log(`✅ 成功更新 .env 文件`);
  console.log(`📡 选定的局域网 IP: ${ip}`);
  console.log(`🔗 接口地址: http://${ip}:${apiPort}`);
  console.log('='.repeat(40) + '\n');
} catch (err) {
  console.error('❌ 写入 .env 失败:', err);
}