// proxy 설정 - CORS 이슈를 해결하기 위한
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
    app.use(
        '/api',
        createProxyMiddleware({
            target: process.env.REACT_APP_PROXY_TARGET || 'http://localhost:3001',
            changeOrigin: true,
        }) 
    );
};