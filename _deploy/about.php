<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="keywords" content="重庆历路行文化科技，数字技术，文化创意，数字化解决方案，招生宣传，招生辅助服务，智能体开发，AI 图片制作，AI 视频制作，AI 技术，技术开发，技术服务，数字文化创意，自费留学中介，咨询策划，业务培训，文化场馆管理，科技中介，信息咨询，会展服务，文旅策划，科普宣传，电影摄制，文艺创作，文化艺术交流，数字创意展览，信息技术咨询">
    <meta name="description" content="重庆历路行，本土招生科技先锋，专注 AI 数字文创、招生宣传、智能体开发，提供全链路数字化服务，助力院校数字化招生升级。">
    <title>关于我们 - 历路行科技</title>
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

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
        }

        body {
            font-family: 'PingFang SC', 'Inter', system-ui, sans-serif;
            background-color: var(--bg-primary);
            color: var(--text-main);
            overflow-x: hidden;
            line-height: 1.8;
        }

        #bg-canvas {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            pointer-events: none;
        }

        .navbar {
            position: fixed;
            top: 0;
            width: 100%;
            padding: 25px 5%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 1000;
            background: var(--nav-bg);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid var(--border);
        }

        .logo {
            font-size: 26px;
            font-weight: 900;
            background: linear-gradient(to right, var(--accent), #818cf8);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: 1px;
            text-decoration: none;
        }

        .nav-right {
            display: flex;
            align-items: center;
            gap: 40px;
        }

        .nav-links {
            display: flex;
            gap: 30px;
            list-style: none;
        }

        .nav-links a {
            color: var(--text-main);
            text-decoration: none;
            font-weight: 500;
            font-size: 15px;
            opacity: 0.7;
            transition: 0.3s;
        }

        .nav-links a:hover {
            opacity: 1;
            color: var(--accent);
        }

        .theme-toggle {
            cursor: pointer;
            width: 54px;
            height: 28px;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: 20px;
            position: relative;
            display: flex;
            align-items: center;
            padding: 0 4px;
        }

        .toggle-ball {
            width: 20px;
            height: 20px;
            background: var(--accent);
            border-radius: 50%;
            transition: 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 10px;
        }

        [data-theme="light"] .toggle-ball { transform: translateX(24px); }

        .page-header {
            padding-top: 140px;
            padding-bottom: 60px;
            text-align: center;
            position: relative;
            z-index: 1;
        }

        .page-header h1 {
            font-size: clamp(36px, 5vw, 56px);
            font-weight: 900;
            margin-bottom: 16px;
        }

        .page-header p {
            font-size: 18px;
            color: var(--text-sub);
        }

        .section {
            padding: 20px 5% 100px;
            max-width: 900px;
            margin: 0 auto;
            position: relative;
            z-index: 1;
        }

        .about-card {
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 36px;
            margin-bottom: 30px;
            transition: 0.3s;
            line-height: 1.9;
        }

        .about-card:hover {
            border-color: var(--accent);
            box-shadow: 0 10px 30px var(--accent-glow);
        }

        .about-card h3 {
            font-size: 20px;
            margin-bottom: 16px;
            color: var(--accent);
        }

        .about-card p {
            font-size: 16px;
            color: var(--text-sub);
        }

        .about-card .scope-text {
            font-size: 14px;
            text-align: justify;
        }

        .about-contact {
            display: flex;
            justify-content: center;
            gap: 40px;
            margin-top: 40px;
            flex-wrap: wrap;
        }

        .contact-item {
            display: flex;
            align-items: center;
            gap: 12px;
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 50px;
            padding: 14px 32px;
            transition: 0.3s;
            font-size: 18px;
            font-weight: 600;
        }

        .contact-item:hover {
            border-color: var(--accent);
            box-shadow: 0 10px 30px var(--accent-glow);
        }

        .contact-item i {
            color: var(--accent);
            font-size: 20px;
        }

        .back-home {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: var(--text-sub);
            text-decoration: none;
            font-size: 16px;
            margin-bottom: 40px;
            transition: 0.3s;
        }

        .back-home:hover {
            color: var(--accent);
        }

        footer {
            padding: 50px 5%;
            text-align: center;
            border-top: 1px solid var(--border);
            background: var(--bg-secondary);
            position: relative;
            z-index: 1;
        }

        footer .logo {
            margin-bottom: 20px;
        }

        footer p {
            color: var(--text-sub);
            font-size: 14px;
        }

        /* --- 移动端汉堡菜单 --- */
        .hamburger {
            display: none;
            flex-direction: column;
            gap: 5px;
            cursor: pointer;
            padding: 5px;
            z-index: 1001;
        }
        .hamburger span {
            display: block;
            width: 24px;
            height: 2px;
            background: var(--text-main);
            border-radius: 2px;
            transition: 0.3s;
        }
        .hamburger.active span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
        .hamburger.active span:nth-child(2) { opacity: 0; }
        .hamburger.active span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }

        .mobile-menu {
            position: fixed;
            top: 0;
            right: -100%;
            width: 70%;
            max-width: 300px;
            height: 100vh;
            background: var(--bg-secondary);
            border-left: 1px solid var(--border);
            z-index: 1002;
            padding: 80px 30px 30px;
            transition: right 0.3s ease;
        }
        .mobile-menu.open { right: 0; }
        .mobile-menu ul { list-style: none; }
        .mobile-menu ul li { margin-bottom: 24px; }
        .mobile-menu ul li a {
            color: var(--text-main);
            text-decoration: none;
            font-size: 18px;
            font-weight: 500;
            opacity: 0.7;
            transition: 0.3s;
        }
        .mobile-menu ul li a:hover { opacity: 1; color: var(--accent); }

        .mobile-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 1001;
            display: none;
        }
        .mobile-overlay.show { display: block; }

        @media (max-width: 768px) {
            .navbar { padding: 15px 5%; }
            .nav-links { display: none; }
            .hamburger { display: flex; }
            .about-contact { gap: 20px; }
            .contact-item { width: 100%; justify-content: center; }
        }

        @media (max-width: 480px) {
            .page-header { padding-top: 100px; padding-bottom: 30px; }
            .page-header h1 { font-size: 28px; }
            .about-card { padding: 24px; }
            .about-card h3 { font-size: 18px; }
            .about-card p { font-size: 15px; }
            .contact-item { font-size: 16px; padding: 12px 20px; }
        }
    </style>
</head>
<body>

    <canvas id="bg-canvas"></canvas>

    <nav class="navbar">
        <a href="index.php" class="logo">重庆历路行科技</a>
        <div class="nav-right">
            <ul class="nav-links">
                <li><a href="index.php">首页</a></li>
                <li><a href="news.php">动态</a></li>
                <li><a href="index.php#services">业务</a></li>
                <li><a href="products.php">产品</a></li>
                <li><a href="http://www.cqllx365.com/ai-studio/#pricing">价格</a></li>
                <li><a href="about.php">关于</a></li>
            </ul>
            <div class="theme-toggle" onclick="toggleTheme()">
                <div class="toggle-ball">
                    <i id="theme-icon" class="fas fa-moon"></i>
                </div>
            </div>
            <div class="hamburger" onclick="toggleMobileMenu()">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    </nav>

    <!-- Mobile Menu -->
    <div class="mobile-overlay" id="mobileOverlay" onclick="closeMobileMenu()"></div>
    <div class="mobile-menu" id="mobileMenu">
        <ul>
            <li><a href="index.php" onclick="closeMobileMenu()">首页</a></li>
            <li><a href="news.php" onclick="closeMobileMenu()">动态</a></li>
            <li><a href="index.php#services" onclick="closeMobileMenu()">业务</a></li>
            <li><a href="products.php" onclick="closeMobileMenu()">产品</a></li>
            <li><a href="http://www.cqllx365.com/ai-studio/#pricing" onclick="closeMobileMenu()">价格</a></li>
            <li><a href="about.php" onclick="closeMobileMenu()">关于</a></li>
        </ul>
    </div>

    <div class="page-header">
        <h1>关于我们</h1>
        <p>重庆历路行文化科技有限责任公司</p>
    </div>

    <section class="section">
        <a href="index.php" class="back-home"><i class="fas fa-arrow-left"></i> 返回首页</a>

        <div class="about-card">
            <p>重庆历路行文化科技有限责任公司是一家专注于数字技术与文化创意融合的科技企业。我们致力于为客户提供招生宣传、智能体开发、AI 图片视频制作等全方位数字化解决方案，以技术创新驱动行业进步，助力客户在数字化时代实现跨越式发展。</p>
        </div>

        <div class="about-card">
            <h3>经营范围</h3>
            <p class="scope-text">一般项目：招生辅助服务；自费出国留学中介服务；咨询策划服务；业务培训（不含教育培训、职业技能培训等需取得许可的培训）；文化场馆管理服务；科技中介服务；信息咨询服务（不含许可类信息咨询服务）；会议及展览服务；创业空间服务；旅游开发项目策划咨询；科普宣传服务；技术服务、技术开发、技术咨询、技术交流、技术转让、技术推广；电影摄制服务；信息技术咨询服务；数字文化创意内容应用服务；文化娱乐经纪人服务；文艺创作；组织文化艺术交流活动；其他文化艺术经纪代理；数字创意产品展览展示服务；商业综合体管理服务；认证咨询；安全咨询服务。（除依法须经批准的项目外，凭营业执照依法自主开展经营活动）</p>
        </div>

        <div class="about-contact">
            <div class="contact-item">
                <i class="fas fa-phone-alt"></i>
                <span>18696664599</span>
            </div>
            <div class="contact-item">
                <i class="fas fa-user-tie"></i>
                <span>崔老师</span>
            </div>
        </div>
    </section>

    <footer>
        <div class="logo">历路行科技</div>
        <p>&copy; 2024 重庆历路行文化科技有限责任公司. All Rights Reserved.</p>
        <p style="margin-top: 8px;"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener" style="color: var(--text-sub); text-decoration: none;">渝ICP备2026012010号-1</a></p>
    </footer>

    <script>
        // Mobile menu functions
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
            const currentTheme = htmlEl.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        }

        function updateThemeIcon(theme) {
            const icon = document.getElementById('theme-icon');
            if (theme === 'light') {
                icon.classList.replace('fa-moon', 'fa-sun');
            } else {
                icon.classList.replace('fa-sun', 'fa-moon');
            }
        }

        /** --- Canvas 粒子动画系统（全页背景）--- **/
        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        const particleCount = 80;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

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
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            draw() {
                const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
                ctx.fillStyle = `rgba(${color}, 0.6)`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
            const lineOpacity = getComputedStyle(document.documentElement).getPropertyValue('--line-opacity').trim();

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 150) {
                        const opacity = parseFloat(lineOpacity) * (1 - dist/150);
                        ctx.strokeStyle = `rgba(${color}, ${opacity})`;
                        ctx.lineWidth = 1.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }

        initParticles();
        animate();

        window.addEventListener('mousemove', (e) => {
            if (particles.length > 0) {
                particles[0].x = e.clientX;
                particles[0].y = e.clientY;
            }
        });
    </script>
</body>
</html>
