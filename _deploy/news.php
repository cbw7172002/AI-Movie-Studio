<?php
$baseDomain = "https://www.cqllx365.com/posts/";
$file_list = [];

$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator('posts'));
$files = [];
foreach ($iterator as $file) {
    if ($file->isFile() && $file->getExtension() === 'md') {
        $files[] = $file->getPathname();
    }
}
$files = array_unique($files);

foreach ($files as $file) {
    if (!is_file($file)) continue;
    $rawContent = file_get_contents($file);
    $mtime = filemtime($file);
    
    $title = basename($file, '.md');
    $dateVal = '';
    $category = '';
    $content = $rawContent;
    
    if (preg_match('/^---\s*\n(.*?)\n---\s*\n(.*)$/s', $rawContent, $fm_match)) {
        $yaml = $fm_match[1];
        $content = $fm_match[2];
        if (preg_match('/^title:\s*(.+)$/m', $yaml, $m)) $title = trim($m[1]);
        if (preg_match('/^date:\s*(.+)$/m', $yaml, $m)) $dateVal = trim($m[1]);
        if (preg_match('/^category:\s*(.*)$/m', $yaml, $m)) $category = trim($m[1]);
    }
    
    $displayDate = !empty($dateVal) ? date("Y-m-d", strtotime(str_replace('/', '-', $dateVal))) : date("Y-m-d", $mtime);
    
    preg_match('/!\[.*?\]\((.*?)\)/', $content, $img_match);
    $raw_image = isset($img_match[1]) ? $img_match[1] : '';
    
    $image = $raw_image;
    if (!empty($raw_image)) {
        $cleanHref = str_replace('\\', '/', $raw_image);
        $assetsKey = "assets/";
        $pos = stripos($cleanHref, $assetsKey);
        if ($pos !== false) {
            $image = $baseDomain . substr($cleanHref, $pos);
        }
    }
    
    preg_match('/^(?!#)(.+)$/m', $content, $desc_match);
    $description = isset($desc_match[1]) ? mb_substr(trim($desc_match[1]), 0, 100) . '...' : '';
    
    $relativePath = str_replace(['posts\\', 'posts/'], '', str_replace('\\', '/', $file));
    $file_list[] = [
        'name' => basename($file, '.md'),
        'title' => $title,
        'description' => $description,
        'image' => $image,
        'url_name' => urlencode($relativePath),
        'time' => $mtime,
        'date' => $displayDate,
        'category' => $category
    ];
}

usort($file_list, function($a, $b) {
    return $b['time'] <=> $a['time'];
});

// 获取分类参数，默认招生宣传
$currentCategory = isset($_GET['category']) ? $_GET['category'] : '招生宣传';

// 按分类筛选
$file_list = array_values(array_filter($file_list, function($item) use ($currentCategory) {
    return $item['category'] === $currentCategory;
}));

// 收集所有分类
$categories = [];
foreach ($file_list as $item) {
    if (!empty($item['category']) && !in_array($item['category'], $categories)) {
        $categories[] = $item['category'];
    }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="keywords" content="重庆历路行文化科技，数字技术，文化创意，数字化解决方案，招生宣传，招生辅助服务，智能体开发，AI 图片制作，AI 视频制作，AI 技术，技术开发，技术服务，数字文化创意，自费留学中介，咨询策划，业务培训，文化场馆管理，科技中介，信息咨询，会展服务，文旅策划，科普宣传，电影摄制，文艺创作，文化艺术交流，数字创意展览，信息技术咨询">
    <meta name="description" content="重庆历路行，本土招生科技先锋，专注 AI 数字文创、招生宣传、智能体开发，提供全链路数字化服务，助力院校数字化招生升级。">
    <title>最新动态 - 历路行科技</title>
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
            line-height: 1.6;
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
            padding-bottom: 50px;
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
            max-width: 1400px;
            margin: 0 auto;
            position: relative;
            z-index: 1;
        }

        .back-home {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: var(--text-sub);
            text-decoration: none;
            font-size: 16px;
            margin-bottom: 30px;
            transition: 0.3s;
        }

        .back-home:hover {
            color: var(--accent);
        }

        /* --- Tabs --- */
        .tabs {
            display: flex;
            justify-content: center;
            gap: 16px;
            margin-bottom: 40px;
            flex-wrap: wrap;
        }

        .tab {
            padding: 10px 28px;
            border-radius: 50px;
            border: 1px solid var(--border);
            background: var(--card-bg);
            color: var(--text-sub);
            text-decoration: none;
            font-size: 15px;
            font-weight: 500;
            transition: 0.3s;
        }

        .tab:hover {
            border-color: var(--accent);
            color: var(--text-main);
        }

        .tab.active {
            background: var(--accent);
            color: white;
            border-color: var(--accent);
            box-shadow: 0 6px 20px var(--accent-glow);
        }

        .news-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .news-item {
            padding: 30px;
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 16px;
            display: flex;
            gap: 24px;
            transition: 0.3s;
            cursor: pointer;
            text-decoration: none;
            color: var(--text-main);
            align-items: flex-start;
        }

        .news-item:hover {
            transform: translateX(10px);
            border-color: var(--accent);
            box-shadow: 0 10px 30px var(--accent-glow);
        }

        .news-item-img {
            width: 200px;
            height: 140px;
            border-radius: 12px;
            background: var(--bg-secondary);
            flex-shrink: 0;
            overflow: hidden;
        }

        .news-item-img img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .news-item-img i {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 48px;
            color: var(--accent);
            opacity: 0.3;
        }

        .news-item-content {
            flex: 1;
            min-width: 0;
        }

        .news-item-content h3 {
            font-size: 22px;
            margin-bottom: 10px;
            line-height: 1.4;
        }

        .news-item-content p {
            font-size: 15px;
            color: var(--text-sub);
            line-height: 1.7;
        }

        .news-date {
            font-size: 14px;
            color: var(--accent);
            font-weight: 600;
            margin-bottom: 10px;
            display: block;
        }

        .news-category {
            display: inline-block;
            font-size: 12px;
            padding: 3px 12px;
            border-radius: 20px;
            background: var(--accent-glow);
            color: var(--accent);
            margin-bottom: 8px;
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
            .news-item { flex-direction: column; }
            .news-item-img {
                width: 100%;
                height: 200px;
            }
        }

        @media (max-width: 480px) {
            .page-header { padding-top: 100px; padding-bottom: 30px; }
            .page-header h1 { font-size: 28px; }
            .news-item { padding: 20px; }
            .news-item-content h3 { font-size: 18px; }
            .tabs { gap: 10px; }
            .tab { padding: 8px 18px; font-size: 13px; }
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
        <h1>最新动态</h1>
        <p>了解我们的最新资讯与行业洞察</p>
    </div>

    <section class="section">
        <a href="index.php" class="back-home"><i class="fas fa-arrow-left"></i> 返回首页</a>

        <!-- 分类标签 -->
        <div class="tabs">
            <?php $tabCategories = ['招生宣传', '智能体开发', 'AI图片视频制作']; ?>
            <?php foreach ($tabCategories as $cat): ?>
                <a href="news.php?category=<?= urlencode($cat) ?>" class="tab <?= $currentCategory === $cat ? 'active' : '' ?>"><?= htmlspecialchars($cat) ?></a>
            <?php endforeach; ?>
        </div>

        <?php if (!empty($file_list)): ?>
        <div class="news-list">
            <?php foreach ($file_list as $item): ?>
                <a href="detail.php?file=<?= $item['url_name'] ?>" class="news-item">
                    <div class="news-item-img">
                        <?php if ($item['image']): ?>
                            <img src="<?= htmlspecialchars($item['image']) ?>" alt="<?= htmlspecialchars($item['title']) ?>">
                        <?php else: ?>
                            <i class="fas fa-file-alt"></i>
                        <?php endif; ?>
                    </div>
                    <div class="news-item-content">
                        <span class="news-date"><?= $item['date'] ?></span>
                        <?php if (!empty($item['category'])): ?>
                            <span class="news-category"><?= htmlspecialchars($item['category']) ?></span>
                        <?php endif; ?>
                        <h3><?= htmlspecialchars($item['title']) ?></h3>
                        <p><?= htmlspecialchars($item['description']) ?></p>
                    </div>
                </a>
            <?php endforeach; ?>
        </div>
        <?php else: ?>
            <p style="text-align: center; color: var(--text-sub); padding: 60px 0;">暂无该分类下的动态</p>
        <?php endif; ?>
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
