<?php
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="keywords" content="重庆历路行文化科技，数字技术，文化创意，数字化解决方案，招生宣传，招生辅助服务，智能体开发，AI 图片制作，AI 视频制作，AI 技术，技术开发，技术服务，数字文化创意，自费留学中介，咨询策划，业务培训，文化场馆管理，科技中介，信息咨询，会展服务，文旅策划，科普宣传，电影摄制，文艺创作，文化艺术交流，数字创意展览，信息技术咨询">
    <meta name="description" content="重庆历路行，本土招生科技先锋，专注 AI 数字文创、招生宣传、智能体开发，提供全链路数字化服务，助力院校数字化招生升级。">
    <title>产品中心 - 历路行科技</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            --bg-primary: #020617;
            --bg-secondary: #0f172a;
            --text-main: #f8fafc;
            --text-sub: #94a3b8;
            --accent: #38bdf8;
            --accent-glow: rgba(56, 189, 248, 0.4);
            --nav-bg: rgba(2, 6, 23, 0.8);
            --card-bg: rgba(30, 41, 59, 0.5);
            --border: rgba(255, 255, 255, 0.1);
            --particle-color: 255, 255, 255;
            --line-opacity: 0.15;
        }
        [data-theme="light"] {
            --bg-primary: #f8fafc;
            --bg-secondary: #ffffff;
            --text-main: #0f172a;
            --text-sub: #64748b;
            --accent: #0284c7;
            --accent-glow: rgba(2, 132, 199, 0.2);
            --nav-bg: rgba(248, 250, 252, 0.95);
            --card-bg: #ffffff;
            --border: rgba(0, 0, 0, 0.08);
            --particle-color: 100, 120, 255;
            --line-opacity: 0.1;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease; }
        body {
            font-family: 'PingFang SC', 'Inter', system-ui, sans-serif;
            background-color: var(--bg-primary);
            color: var(--text-main);
            overflow-x: hidden;
            line-height: 1.6;
        }
        a { text-decoration: none; }
        canvas#bg-canvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
        .navbar { z-index: 1000; }
        footer, .section { position: relative; z-index: 1; }

        .navbar {
            position: fixed; top: 0; width: 100%; padding: 25px 5%;
            display: flex; justify-content: space-between; align-items: center;
            z-index: 1000; background: var(--nav-bg);
            backdrop-filter: blur(20px); border-bottom: 1px solid var(--border);
        }
        .logo {
            font-size: 26px; font-weight: 900;
            background: linear-gradient(to right, var(--accent), #818cf8);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: 1px;
        }
        .nav-right { display: flex; align-items: center; gap: 40px; }
        .nav-links { display: flex; gap: 30px; list-style: none; }
        .nav-links a {
            color: var(--text-main); font-weight: 500; font-size: 15px; opacity: 0.7; transition: 0.3s;
        }
        .nav-links a:hover { opacity: 1; color: var(--accent); }
        .nav-links a.active { opacity: 1; color: var(--accent); }

        .theme-toggle {
            cursor: pointer; width: 54px; height: 28px;
            background: var(--bg-secondary); border: 1px solid var(--border);
            border-radius: 20px; position: relative; display: flex; align-items: center; padding: 0 4px;
        }
        .toggle-ball {
            width: 20px; height: 20px; background: var(--accent);
            border-radius: 50%; transition: 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            display: flex; align-items: center; justify-content: center; color: white; font-size: 10px;
        }
        [data-theme="light"] .toggle-ball { transform: translateX(24px); }

        .page-hero {
            padding: 160px 5% 80px; text-align: center; position: relative; z-index: 1;
        }
        .page-hero h1 {
            font-size: clamp(36px, 6vw, 60px); font-weight: 800; margin-bottom: 16px;
        }
        .page-hero p {
            color: var(--text-sub); font-size: 18px; max-width: 600px; margin: 0 auto;
        }

        .section {
            padding: 60px 5% 100px; max-width: 1200px; margin: 0 auto; position: relative; z-index: 1;
        }
        .section-title {
            font-size: 42px; font-weight: 800; text-align: center; margin-bottom: 60px;
        }

        .products-grid {
            display: flex; justify-content: center; gap: 30px;
        }
        .product-card { max-width: 480px; width: 100%; }
        .product-card {
            background: var(--card-bg); border: 1px solid var(--border);
            border-radius: 20px; padding: 36px 28px; text-align: center;
            transition: 0.3s; cursor: pointer; display: block; color: inherit; text-decoration: none;
        }
        .product-card:hover {
            transform: translateY(-8px); border-color: var(--accent);
            box-shadow: 0 20px 50px var(--accent-glow);
        }
        .product-icon {
            width: 70px; height: 70px; border-radius: 50%;
            background: var(--accent-glow); display: flex; align-items: center; justify-content: center;
            margin: 0 auto 24px; font-size: 30px; color: var(--accent);
        }
        .product-card h3 { font-size: 22px; margin-bottom: 14px; }
        .product-card p { font-size: 15px; color: var(--text-sub); line-height: 1.7; }
        .product-tag {
            display: inline-block; margin-top: 16px; padding: 4px 16px; border-radius: 20px;
            font-size: 12px; font-weight: 600;
            background: var(--accent-glow); color: var(--accent);
        }
        .product-card .btn-small {
            display: inline-flex; align-items: center; gap: 6px; margin-top: 20px;
            padding: 10px 24px; border-radius: 50px; font-size: 14px; font-weight: 600;
            background: var(--accent); color: white; transition: 0.3s;
        }
        .product-card:hover .btn-small { transform: scale(1.05); box-shadow: 0 10px 25px var(--accent-glow); }
        .btn-small:hover { transform: scale(1.08); box-shadow: 0 10px 25px var(--accent-glow); }

        .btn {
            padding: 15px 35px; border-radius: 50px; font-weight: 600;
            text-decoration: none; display: inline-block; transition: 0.3s;
        }
        .btn-primary {
            background: var(--accent); color: white; box-shadow: 0 10px 25px var(--accent-glow);
        }
        .btn-primary:hover { transform: scale(1.05); box-shadow: 0 15px 35px var(--accent-glow); }

        footer {
            padding: 50px 5%; text-align: center; border-top: 1px solid var(--border);
            background: var(--bg-secondary); position: relative; z-index: 1;
        }
        footer .logo { margin-bottom: 20px; }
        footer p { color: var(--text-sub); font-size: 14px; }

        .hamburger {
            display: none; flex-direction: column; gap: 5px; cursor: pointer; padding: 5px; z-index: 1001;
        }
        .hamburger span {
            display: block; width: 24px; height: 2px;
            background: var(--text-main); border-radius: 2px; transition: 0.3s;
        }
        .hamburger.active span:nth-child(1) { transform: rotate(45deg) translate(5px,5px); }
        .hamburger.active span:nth-child(2) { opacity: 0; }
        .hamburger.active span:nth-child(3) { transform: rotate(-45deg) translate(5px,-5px); }

        .mobile-menu {
            position: fixed; top: 0; right: -100%; width: 70%; max-width: 300px; height: 100vh;
            background: var(--bg-secondary); border-left: 1px solid var(--border);
            z-index: 1002; padding: 80px 30px 30px; transition: right 0.3s ease;
        }
        .mobile-menu.open { right: 0; }
        .mobile-menu ul { list-style: none; }
        .mobile-menu ul li { margin-bottom: 24px; }
        .mobile-menu ul li a { color: var(--text-main); font-size: 18px; font-weight: 500; opacity: 0.7; transition: 0.3s; }
        .mobile-menu ul li a:hover { opacity: 1; color: var(--accent); }

        .mobile-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); z-index: 1001; display: none;
        }
        .mobile-overlay.show { display: block; }

        @media (max-width: 992px) {
            .navbar { padding: 15px 5%; }
            .nav-links { display: none; }
            .hamburger { display: flex; }
        }
        @media (hover: none) and (pointer: coarse) {
            .product-card:hover { transform: none; box-shadow: none; }
            .product-card:hover .btn-small { transform: none; box-shadow: none; }
        }
        @media (max-width: 768px) {
            .page-hero { padding: 120px 5% 40px; }
            .page-hero h1 { font-size: 32px; }
            .page-hero p { font-size: 15px; }
            .section { padding: 40px 5% 60px; }
            .section-title { font-size: 26px; margin-bottom: 36px; }
            .products-grid { flex-direction: column; align-items: center; gap: 16px; }
            .product-card { padding: 24px 20px; }
            .product-card h3 { font-size: 18px; }
            .product-icon { width: 56px; height: 56px; font-size: 24px; margin-bottom: 16px; }
        }
        @media (max-width: 480px) {
            .navbar { padding: 12px 4%; }
            .logo { font-size: 20px; }
            .page-hero h1 { font-size: 26px; }
            .product-card { padding: 20px 14px; border-radius: 14px; }
        }
    </style>
</head>
<body>
    <nav class="navbar">
        <a href="/" class="logo">重庆历路行科技</a>
        <div class="nav-right">
            <ul class="nav-links">
                <li><a href="/">首页</a></li>
                <li><a href="news.php">动态</a></li>
                <li><a href="/#services">业务</a></li>
                <li><a href="products.php" class="active">产品</a></li>
                <li><a href="http://www.cqllx365.com/ai-studio/#pricing">价格</a></li>
                <li><a href="about.php">关于</a></li>
            </ul>
            <div class="theme-toggle" onclick="toggleTheme()">
                <div class="toggle-ball"><i id="theme-icon" class="fas fa-moon"></i></div>
            </div>
            <div class="hamburger" onclick="toggleMobileMenu()">
                <span></span><span></span><span></span>
            </div>
        </div>
    </nav>

    <div class="mobile-overlay" id="mobileOverlay" onclick="closeMobileMenu()"></div>
    <div class="mobile-menu" id="mobileMenu">
        <ul>
            <li><a href="/" onclick="closeMobileMenu()">首页</a></li>
            <li><a href="news.php" onclick="closeMobileMenu()">动态</a></li>
            <li><a href="/#services" onclick="closeMobileMenu()">业务</a></li>
            <li><a href="products.php" onclick="closeMobileMenu()" style="opacity:1;color:var(--accent);">产品</a></li>
            <li><a href="http://www.cqllx365.com/ai-studio/#pricing" onclick="closeMobileMenu()">价格</a></li>
            <li><a href="about.php" onclick="closeMobileMenu()">关于</a></li>
        </ul>
    </div>

    <canvas id="bg-canvas"></canvas>

    <div class="page-hero">
        <h1>产品中心</h1>
        <p>AI 驱动的前沿产品，为影视创作赋能</p>
    </div>

    <section class="section">
        <div class="products-grid">
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-film"></i></div>
                <h3>AI 制片厂</h3>
                <p>影视级 AI 创作平台，从剧本到成片全流程 AI 驱动，在无限画布中连接创意节点。</p>
                <span class="product-tag">AI 影视创作</span>
                <div class="btn-small">了解详情</div>
            </a>
            <!-- 角色设计工具
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-robot"></i></div>
                <h3>角色设计工具</h3>
                <p>AI 生成角色三视图、表情九宫格与服装特写，快速构建统一视觉风格的角色资产库。</p>
                <span class="product-tag">角色资产</span>
                <div class="btn-small">了解详情 <i class="fas fa-arrow-right"></i></div>
            </a>
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-image"></i></div>
                <h3>AI 文生图</h3>
                <p>接入即梦、Gemini 等模型，从文字描述生成高质量图片，支持风格控制与迭代优化。</p>
                <span class="product-tag">图片生成</span>
                <div class="btn-small">了解详情 <i class="fas fa-arrow-right"></i></div>
            </a>
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-video"></i></div>
                <h3>AI 文生视频</h3>
                <p>集成 MiniMax、可灵 Kling、即梦视频模型，文字直接生成短视频片段，多风格输出。</p>
                <span class="product-tag">视频生成</span>
                <div class="btn-small">了解详情 <i class="fas fa-arrow-right"></i></div>
            </a>
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-project-diagram"></i></div>
                <h3>节点工作流引擎</h3>
                <p>在无限画布上自由连接各功能节点，构建从创意到成片的自动化影视制作管线。</p>
                <span class="product-tag">工作流</span>
                <div class="btn-small">了解详情 <i class="fas fa-arrow-right"></i></div>
            </a>
            <a href="http://www.cqllx365.com/ai-studio/" target="_blank" class="product-card">
                <div class="product-icon"><i class="fas fa-cloud"></i></div>
                <h3>云端资产库</h3>
                <p>WebDAV 云素材管理，角色立绘、场景参考与表情包批量导入，团队协作共享。</p>
                <span class="product-tag">资产管理</span>
                <div class="btn-small">了解详情 <i class="fas fa-arrow-right"></i></div>
            </a> -->
        </div>
    </section>

    <footer>
        <div class="logo">历路行科技</div>
        <p>&copy; 2024 重庆历路行文化科技有限责任公司. All Rights Reserved.</p>
        <p style="margin-top: 8px;"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener" style="color: var(--text-sub); text-decoration: none;">渝ICP备2026012010号-1</a></p>
    </footer>

    <script>
        function toggleMobileMenu() {
            document.getElementById('mobileMenu').classList.toggle('open');
            document.getElementById('mobileOverlay').classList.toggle('show');
            document.querySelector('.hamburger').classList.toggle('active');
        }
        function closeMobileMenu() {
            document.getElementById('mobileMenu').classList.remove('open');
            document.getElementById('mobileOverlay').classList.remove('show');
            document.querySelector('.hamburger').classList.remove('active');
        }
        (function initTheme() {
            const htmlEl = document.documentElement;
            const savedTheme = localStorage.getItem('theme') || 'dark';
            htmlEl.setAttribute('data-theme', savedTheme);
            updateThemeIcon(savedTheme);
        })();
        function toggleTheme() {
            const htmlEl = document.documentElement;
            const cur = htmlEl.getAttribute('data-theme');
            const next = cur === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateThemeIcon(next);
        }
        function updateThemeIcon(theme) {
            const icon = document.getElementById('theme-icon');
            if (theme === 'light') { icon.classList.replace('fa-moon','fa-sun'); }
            else { icon.classList.replace('fa-sun','fa-moon'); }
        }

        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        const isMobile = window.innerWidth < 768;
        const particleCount = isMobile ? 30 : 80;

        function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() { this.init(); }
            init() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2 + 1;
            }
            update() {
                this.x += this.vx; this.y += this.vy;
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            draw() {
                const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
                ctx.fillStyle = `rgba(${color}, 0.6)`;
                ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill();
            }
        }
        function initParticles() { particles = []; for (let i = 0; i < particleCount; i++) particles.push(new Particle()); }
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
            const lineOpacity = getComputedStyle(document.documentElement).getPropertyValue('--line-opacity').trim();
            for (let i = 0; i < particles.length; i++) {
                particles[i].update(); particles[i].draw();
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        ctx.strokeStyle = `rgba(${color}, ${parseFloat(lineOpacity) * (1 - dist/150)})`;
                        ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y); ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        initParticles(); animate();
        window.addEventListener('mousemove', (e) => { if(particles.length > 0) { particles[0].x = e.clientX; particles[0].y = e.clientY; } });
    </script>
</body>
</html>
