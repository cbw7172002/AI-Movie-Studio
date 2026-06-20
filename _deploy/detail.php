<?php
$file = isset($_GET['file']) ? $_GET['file'] : '';
$filepath = 'posts/' . $file;
// 安全：防止目录穿越
$filepath = str_replace('\\', '/', $filepath);
$filepath = preg_replace('/\.\.\//', '', $filepath);

if (!file_exists($filepath) || !is_file($filepath)) {
    header("HTTP/1.0 404 Not Found");
    echo "文章不存在";
    exit;
}

$rawContent = file_get_contents($filepath);

// 解析 YAML front matter
$title = basename($file, '.md');
$date = '';
$source_url = '';
$source_type = '';
$content = $rawContent;

if (preg_match('/^---\s*\n(.*?)\n---\s*\n(.*)$/s', $rawContent, $fm_match)) {
    $yaml = $fm_match[1];
    $content = $fm_match[2];

    if (preg_match('/^title:\s*(.+)$/m', $yaml, $m)) $title = trim($m[1]);
    if (preg_match('/^date:\s*(.+)$/m', $yaml, $m)) $date = trim($m[1]);
    if (preg_match('/^source_url:\s*(.+)$/m', $yaml, $m)) $source_url = trim($m[1]);
    if (preg_match('/^source_type:\s*(.+)$/m', $yaml, $m)) $source_type = trim($m[1]);
    if (preg_match('/^category:\s*(.*)$/m', $yaml, $m)) $category = trim($m[1]);
}

$category = isset($category) ? $category : '';

// 格式化日期
if (!empty($date)) {
    $dateFormatted = date("Y年m月d日", strtotime(str_replace('/', '-', $date)));
} else {
    $mtime = filemtime($filepath);
    $dateFormatted = date("Y年m月d日", $mtime);
}

// 提取第一张图片作为封面
preg_match('/!\[.*?\]\((.*?)\)/', $content, $img_match);
$raw_cover = isset($img_match[1]) ? $img_match[1] : '';

// 图片基础域名
$baseDomain = "https://www.cqllx365.com/posts/";
$cover_image = $raw_cover;
if (!empty($raw_cover)) {
    $cleanHref = str_replace('\\', '/', $raw_cover);
    $assetsKey = "assets/";
    $pos = stripos($cleanHref, $assetsKey);
    if ($pos !== false) {
        $cover_image = $baseDomain . substr($cleanHref, $pos);
    }
}

$readTime = ceil(mb_strlen(strip_tags($content)) / 400);
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="keywords" content="重庆历路行文化科技，数字技术，文化创意，数字化解决方案，招生宣传，招生辅助服务，智能体开发，AI 图片制作，AI 视频制作，AI 技术，技术开发，技术服务，数字文化创意，自费留学中介，咨询策划，业务培训，文化场馆管理，科技中介，信息咨询，会展服务，文旅策划，科普宣传，电影摄制，文艺创作，文化艺术交流，数字创意展览，信息技术咨询">
    <meta name="description" content="重庆历路行，本土招生科技先锋，专注 AI 数字文创、招生宣传、智能体开发，提供全链路数字化服务，助力院校数字化招生升级。">
    <title><?= htmlspecialchars($title) ?> - 历路行科技</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="js/github-markdown-light.min.css?v=1">
    <meta name="referrer" content="no-referrer">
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
            --particle-color: 2, 132, 199;
            --line-opacity: 0.3;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            transition: background-color 0.4s ease, color 0.4s ease;
        }

        body {
            font-family: 'PingFang SC', 'Inter', system-ui, sans-serif;
            background-color: var(--bg-primary);
            color: var(--text-main);
            line-height: 1.8;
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
            gap: 30px;
        }

        .back-btn {
            color: var(--text-main);
            text-decoration: none;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 8px;
            opacity: 0.7;
            transition: 0.3s;
        }

        .back-btn:hover {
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

        /* 文章头部 */
        .article-header {
            padding-top: 120px;
            padding-bottom: 60px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }

        #header-canvas {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
            pointer-events: none;
        }

        .article-header-content {
            position: relative;
            z-index: 10;
            max-width: 900px;
            margin: 0 auto;
            padding: 0 20px;
        }

        .article-title {
            font-size: clamp(32px, 5vw, 56px);
            font-weight: 900;
            margin-bottom: 20px;
            line-height: 1.2;
        }

        .article-meta {
            color: var(--text-sub);
            font-size: 16px;
            display: flex;
            justify-content: center;
            gap: 30px;
            flex-wrap: wrap;
        }

        .article-meta span {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* 封面图 */
        .article-cover {
            max-width: 1200px;
            margin: 0 auto 60px;
            padding: 0 20px;
        }

        .article-cover img {
            width: 100%;
            border-radius: 24px;
            box-shadow: 0 20px 60px var(--accent-glow);
        }

        /* 文章内容 */
        .article-content {
			color: var(--text-main);
            max-width: 800px;
            margin: 0 auto;
            padding: 0 20px 100px;
            font-size: 18px;
            line-height: 2;
        }
		
		.markdown-body .highlight pre, .markdown-body pre {
			background-color: var(--bg-secondary, #f6f8fa);
			color: var(--text-main, #24292f);
			border: 1px solid var(--border, #d0d7de);
		}

		/* 让表格背景与普通内容卡片保持一致 */
		.markdown-body table,
		.markdown-body th,
		.markdown-body td {
			background-color: var(--bg-secondary, #fff);
			border-color: var(--border, #eaeaea);
			color: var(--text-main);
		}

		/* 如果希望表头颜色略深一点以示区分 */
		thead tr {
			background-color: var(--bg-tertiary, #f9f9f9);
		}
		
		
        .article-content h1 {
            font-size: 36px;
            margin: 40px 0 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid var(--border);
        }

        .article-content h2 {
            font-size: 28px;
            margin: 35px 0 18px;
            color: var(--accent);
        }

        .article-content h3 {
            font-size: 22px;
            margin: 30px 0 15px;
        }

        .article-content p {
            margin-bottom: 20px;
            color: var(--text-sub);
        }

        .article-content a {
            color: var(--accent);
            text-decoration: none;
            border-bottom: 1px solid var(--accent);
            transition: 0.3s;
        }

        .article-content a:hover {
            opacity: 0.7;
        }

        .article-content img {
            display: block;
            margin: 30px auto;
            box-shadow: 0 10px 30px var(--accent-glow);
        }

        .article-content strong {
            color: var(--text-main);
            font-weight: 700;
        }

        /* 代码块与复制按钮样式 */
        .code-block-wrapper {
            position: relative;
            margin: 20px 0;
        }
        .code-copy-btn {
            position: absolute;
            top: 8px;
            right: 8px;
            padding: 4px 12px;
            background: var(--accent);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 13px;
            opacity: 0.8;
            transition: opacity 0.2s;
        }
        .code-copy-btn:hover {
            opacity: 1;
        }
        .copy-wrapper {
            display: inline-flex;
            align-items: center;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 2px 2px 2px 12px;
            margin: 0 4px;
        }
        .copy-wrapper code {
            background: transparent;
            padding: 4px 0;
        }
        .copy-btn-inline {
            margin-left: 8px;
            padding: 4px 10px;
            background: var(--accent);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
        }

        footer {
            padding: 50px 5%;
            text-align: center;
            border-top: 1px solid var(--border);
            background: var(--bg-secondary);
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
            .nav-links, .nav-right .back-btn { display: none; }
            .hamburger { display: flex; }
            .article-meta {
                font-size: 14px;
                gap: 15px;
            }
            .article-content {
                font-size: 16px;
            }
        }

        @media (max-width: 480px) {
            .article-header { padding-top: 100px; padding-bottom: 30px; }
            .article-title { font-size: 24px; }
            .article-content { font-size: 15px; padding: 0 15px 80px; }
            .article-cover { margin-bottom: 30px; }
        }
    </style>
</head>
<body>

    <nav class="navbar">
        <a href="index.php" class="logo">重庆历路行科技</a>
        <div class="nav-right">
            <a href="news.php" class="back-btn">
                <i class="fas fa-arrow-left"></i>
                返回动态
            </a>
            <a href="index.php" class="back-btn">
                <i class="fas fa-home"></i>
                首页
            </a>
            <a href="about.php" class="back-btn">
                <i class="fas fa-info-circle"></i>
                关于
            </a>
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

    <div class="article-header">
        <canvas id="header-canvas"></canvas>
        <div class="article-header-content">
            <h1 class="article-title"><?= htmlspecialchars($title) ?></h1>
            <div class="article-meta">
                <span><i class="far fa-calendar"></i> <?= $dateFormatted ?></span>
                <span><i class="far fa-clock"></i> 阅读时间 <?= $readTime ?> 分钟</span>
            </div>
        </div>
    </div>

    <?php if ($cover_image): ?>
    <div class="article-cover">
        <img src="<?= htmlspecialchars($cover_image) ?>" alt="<?= htmlspecialchars($title) ?>">
    </div>
    <?php endif; ?>

    <!-- 文章内容容器，由前端 marked 渲染 -->
    <article id="content" class="article-content markdown-body">
        正在解析内容...
    </article>

    <?php if (!empty($source_url)): ?>
    <div style="max-width: 800px; margin: -60px auto 100px; padding: 0 20px; text-align: right;">
        <a href="<?= htmlspecialchars($source_url) ?>" target="_blank" rel="noopener" style="color: var(--accent); text-decoration: none; font-size: 14px; border-bottom: 1px solid var(--accent);">
            <i class="fas fa-external-link-alt" style="margin-right: 6px;"></i>原文章地址
        </a>
    </div>
    <?php endif; ?>

    <footer>
        <div class="logo" style="margin-bottom: 20px;">历路行科技</div>
        <p>&copy; 2024 重庆历路行文化科技有限责任公司. All Rights Reserved.</p>
        <p style="margin-top: 8px;"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener" style="color: var(--text-sub); text-decoration: none;">渝ICP备2026012010号-1</a></p>
    </footer>

    <script src="js/marked.min.js"></script>
    <script>
        // 从 PHP 获取原始 Markdown 内容
        const rawMarkdown = <?php echo json_encode($content); ?>;
        // 图片基础路径（请根据实际情况修改）
        const baseDomain = "<?php echo $baseDomain; ?>";

        // 1. 配置 Marked 渲染器
        const renderer = new marked.Renderer();

        // 修复图片解析逻辑（兼容新版 marked）
        renderer.image = function(tokenOrHref, title, text) {
            let href = "";
            let imgTitle = "";
            let imgText = "";

            if (typeof tokenOrHref === 'object' && tokenOrHref !== null) {
                href = tokenOrHref.href || "";
                imgTitle = tokenOrHref.title || "";
                imgText = tokenOrHref.text || "";
            } else {
                href = tokenOrHref || "";
                imgTitle = title || "";
                imgText = text || "";
            }

            let cleanHref = String(href).replace(/\\/g, '/');
            const assetsKey = "assets/";
            const index = cleanHref.toLowerCase().indexOf(assetsKey);
            
            let finalSrc = href;
            if (index !== -1) {
                finalSrc = baseDomain + cleanHref.substring(index);
            }

            return `<img src="${finalSrc}" alt="${imgText}" title="${imgTitle}" style="max-width:100%; border-radius:12px; margin:20px 0;">`;
        };

        // 2. 解析自定义 {copy} 标签
        function parseCustomTags(text) {
            return text.replace(/([^\s\n\(\)\#]+)\s*\{copy\}/g, (match, p1) => {
                return `<span class="copy-wrapper"><code>${p1}</code><button class="copy-btn-inline" onclick="copyAction('${p1}', this)">复制</button></span>`;
            });
        }

        // 3. 执行渲染
        const processedMd = parseCustomTags(rawMarkdown);
        document.getElementById('content').innerHTML = marked.parse(processedMd, { renderer: renderer });

        // 4. 代码块一键复制
        function addCodeCopyButtons() {
            document.querySelectorAll('pre').forEach(pre => {
                const wrapper = document.createElement('div');
                wrapper.className = 'code-block-wrapper';
                pre.parentNode.insertBefore(wrapper, pre);
                wrapper.appendChild(pre);

                const btn = document.createElement('button');
                btn.className = 'code-copy-btn';
                btn.innerText = '复制内容';
                btn.onclick = () => copyAction(pre.innerText, btn);
                wrapper.appendChild(btn);
            });
        }

        // 5. 通用复制函数
        async function copyAction(text, btn) {
            try {
                await navigator.clipboard.writeText(text);
                const originalText = btn.innerText;
                btn.innerText = '✅ 已复制';
                setTimeout(() => btn.innerText = originalText, 1500);
            } catch (err) {
                const input = document.createElement('textarea');
                input.value = text;
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
                btn.innerText = '✅ 已复制';
                setTimeout(() => btn.innerText = '复制内容', 1500);
            }
        }

        addCodeCopyButtons();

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

        const canvas = document.getElementById('header-canvas');
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.radius = Math.random() * 1.5 + 0.5;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            draw() {
                const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
                ctx.fillStyle = `rgba(${color}, 0.5)`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < 50; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const color = getComputedStyle(document.documentElement).getPropertyValue('--particle-color').trim();
            const lineOpacity = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--line-opacity').trim());
            
            particles.forEach((p, i) => {
                p.update();
                p.draw();
                
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = p.x - particles[j].x;
                    const dy = p.y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < 120) {
                        ctx.strokeStyle = `rgba(${color}, ${lineOpacity * (1 - dist/120)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            });
            requestAnimationFrame(animate);
        }
        animate();
    </script>
</body>
</html>