function generateSensorData(deviceId) {
  return {
    device_id: deviceId,
    temperature: 22 + Math.random() * 5,
    humidity: 55 + Math.random() * 10,
    timestamp: new Date().toISOString()
  };
}

module.exports = generateSensorData;
