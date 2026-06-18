const ccxt = require('ccxt');
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

// 1. Express Server aur WebSockets Setup
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(__dirname)); // HTML files load karne ke liye

const exchange = new ccxt.binance({ 'enableRateLimit': true });
const SYMBOL = 'BTC/USDT';

// Jab bhi browser khulega, yeh connection active ho jayega
wss.on('connection', (ws) => {
    console.log('Browser connected to Bot Backend! 🟢');
});

// Live Data browser ko bhejne ka function
function sendDataToUI(price, logMessage) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ price, logMessage }));
        }
    });
}

// 2. Main Bot Logic
async function startBot() {
    setInterval(async () => {
        try {
            const ticker = await exchange.fetchTicker(SYMBOL);
            const currentPrice = ticker.last;
            
            console.log(`[BACKEND] Price: $${currentPrice}`);
            
            // UI ko data send kar rahe hain
            sendDataToUI(currentPrice, `[LIVE] Price tracked: $${currentPrice}`);

        } catch (error) {
            sendDataToUI(null, `[ERROR] ${error.message}`);
        }
    }, 3000); // Har 3 second baad data update hoga
}

// Server port 3000 par chalega
server.listen(3000, () => {
    console.log("=== Bot Server started on http://localhost:3000 ===");
    startBot();
});