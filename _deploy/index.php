<?php
$baseDomain = "https://www.cqllx365.com/posts/";
$file_list = [];

// 递归读取 posts 目录下所有 md 文件
$files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator('posts'));
$mdFiles = [];
foreach ($files as $file) {
    if ($file->isFile() && $file->getExtension() === 'md') {
        $mdFiles[] = $file->getPathname();
    }
}
$mdFiles = array_unique($mdFiles);

foreach ($mdFiles as $file) {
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
        'category' => $category,
        'month_group' => !empty($dateVal) ? date("Y年m月", strtotime(str_replace('/', '-', $dateVal))) : date("Y年m月", $mtime),
        'month_id' => !empty($dateVal) ? date("Y-m", strtotime(str_replace('/', '-', $dateVal))) : date("Y-m", $mtime),
        'size' => round(filesize($file) / 1024, 1) . ' KB'
    ];
}

// 按时间从新到旧排序
usort($file_list, function($a, $b) {
    return $b['time'] <=> $a['time'];
});

// 获取最新的4篇文章用于展示
$latest_news = array_slice($file_list, 0, 4);
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="keywords" content="重庆历路行文化科技，数字技术，文化创意，数字化解决方案，招生宣传，招生辅助服务，智能体开发，AI 图片制作，AI 视频制作，AI 技术，技术开发，技术服务，数字文化创意，自费留学中介，咨询策划，业务培训，文化场馆管理，科技中介，信息咨询，会展服务，文旅策划，科普宣传，电影摄制，文艺创作，文化艺术交流，数字创意展览，信息技术咨询">
    <meta name="description" content="重庆历路行，本土招生科技先锋，专注 AI 数字文创、招生宣传、智能体开发，提供全链路数字化服务，助力院校数字化招生升级。">
    <title>历路行科技 - 智慧引领创新</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            /* 深度黑夜模式 */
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
            /* 纯净白天模式 */
            --bg-primary: #f8fafc;
            --bg-secondary: #ffffff;
            --text-main: #0f172a;
            --text-sub: #64748b;
            --accent: #0284c7;
            --accent-glow: rgba(2, 132, 199, 0.2);
            --nav-bg: rgba(248, 250, 252, 0.95);
            --card-bg: #ffffff;
            --border: rgba(0, 0, 0, 0.08);
			--particle-color: 100, 120, 255; /* 深蓝色 RGB */
			--line-opacity: 0.1; /* 适中的透明度 */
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

        /* --- 导航栏 --- */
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

        /* 切换开关样式优化 */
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

        /* --- Hero Section --- */
        .hero {
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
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

        .navbar { z-index: 1000; }
        footer { position: relative; z-index: 1; }
        .section { position: relative; z-index: 1; }

        .hero-content {
            position: relative;
            z-index: 10;
            text-align: center;
            padding: 0 20px;
            max-width: 1000px;
        }

        .hero-title {
            font-size: clamp(40px, 7vw, 90px);
            font-weight: 900;
            margin-bottom: 24px;
            line-height: 1.1;
            background: linear-gradient(180deg, var(--text-main) 0%, var(--text-sub) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .hero-desc {
            font-size: 20px;
            color: var(--text-sub);
            margin-bottom: 40px;
            max-width: 700px;
            margin-left: auto;
            margin-right: auto;
        }

        /* --- 新闻板块 --- */
        .section {
            padding: 100px 5%;
            max-width: 1400px;
            margin: 0 auto;
        }

        .section-title {
            font-size: 48px;
            font-weight: 800;
            margin-bottom: 20px;
            text-align: center;
        }

        .section-subtitle {
            text-align: center;
            color: var(--text-sub);
            font-size: 18px;
            margin-bottom: 60px;
        }

        .news-grid {
            display: grid;
            grid-template-columns: 1.5fr 1fr;
            gap: 30px;
            margin-top: 40px;
        }

        .news-featured {
            position: relative;
            border-radius: 24px;
            overflow: hidden;
            height: 500px;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            cursor: pointer;
            transition: 0.3s;
        }

        .news-featured:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 50px var(--accent-glow);
        }

        .news-img-placeholder {
            width: 100%;
            height: 100%;
            object-fit: cover;
            background: linear-gradient(45deg, var(--bg-secondary), var(--accent-glow));
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 80px;
            opacity: 0.4;
        }

        .news-img-placeholder img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        .news-featured .news-img-placeholder {
            opacity: 1;
        }
        .news-featured .news-img-placeholder i {
            opacity: 0.3;
        }

        .news-content-overlay {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 40px;
            background: linear-gradient(transparent, rgba(0,0,0,0.9));
            color: white;
        }

        .news-content-overlay h3 {
            font-size: 28px;
            margin-bottom: 10px;
        }

        .news-content-overlay p {
            font-size: 16px;
            opacity: 0.8;
        }

        .news-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .news-item {
            padding: 25px;
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 16px;
            display: flex;
            gap: 20px;
            transition: 0.3s;
            cursor: pointer;
            text-decoration: none;
            color: var(--text-main);
        }

        .news-item:hover {
            transform: translateX(10px);
            border-color: var(--accent);
            box-shadow: 0 10px 30px var(--accent-glow);
        }

        .news-item-img {
            width: 80px;
            height: 80px;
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
            font-size: 32px;
            color: var(--accent);
            opacity: 0.3;
        }

        .news-item-content h4 {
            font-size: 18px;
            margin-bottom: 8px;
        }

        .news-item-content p {
            font-size: 14px;
            color: var(--text-sub);
            line-height: 1.5;
        }

        .news-date {
            font-size: 13px;
            color: var(--accent);
            font-weight: 600;
            margin-bottom: 8px;
            display: block;
        }

        /* --- 业务板块 --- */
        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 30px;
            margin-top: 40px;
        }

        .service-card {
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 40px 30px;
            text-align: center;
            transition: 0.3s;
        }

        .service-card:hover {
            transform: translateY(-8px);
            border-color: var(--accent);
            box-shadow: 0 20px 50px var(--accent-glow);
        }

        .service-icon {
            width: 70px;
            height: 70px;
            border-radius: 50%;
            background: var(--accent-glow);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
            font-size: 30px;
            color: var(--accent);
        }

        .service-card h3 {
            font-size: 22px;
            margin-bottom: 14px;
        }

        .service-card p {
            font-size: 15px;
            color: var(--text-sub);
            line-height: 1.7;
        }

        /* --- 按钮样式 --- */
        .btn {
            padding: 15px 35px;
            border-radius: 50px;
            font-weight: 600;
            text-decoration: none;
            display: inline-block;
            transition: 0.3s;
        }

        .btn-primary {
            background: var(--accent);
            color: white;
            box-shadow: 0 10px 25px var(--accent-glow);
        }

        .btn-primary:hover {
            transform: scale(1.05);
            box-shadow: 0 15px 35px var(--accent-glow);
        }

        /* Footer */
        footer {
            padding: 50px 5%;
            text-align: center;
            border-top: 1px solid var(--border);
            background: var(--bg-secondary);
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

        /* 响应式 */
        @media (max-width: 992px) {
            .news-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr; }
            .navbar { padding: 15px 5%; }
            .nav-links { display: none; }
            .hamburger { display: flex; }
            .news-featured { height: 340px; }
        }

        @media (hover: none) and (pointer: coarse) {
            .news-item:hover { transform: none; }
            .news-featured:hover { transform: none; box-shadow: none; }
            .service-card:hover { transform: none; box-shadow: none; }
            .btn-primary:hover { transform: none; }
        }

        @media (max-width: 768px) {
            .hero { height: 85vh; min-height: 500px; }
            .hero-title { font-size: 36px; }
            .section.news-section { padding: 40px 5%; }
            .section.news-section .section-title { font-size: 26px; }
            .section.news-section .section-subtitle { font-size: 15px; margin-bottom: 20px; }
            .news-grid { gap: 16px; margin-top: 20px; }
            .news-featured { height: 180px; border-radius: 14px; }
            .news-content-overlay { padding: 14px; }
            .news-content-overlay h3 { font-size: 16px; margin-bottom: 4px; }
            .news-content-overlay p { font-size: 12px; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
            .news-content-overlay .news-date { font-size: 11px; margin-bottom: 4px; }
            .news-list { gap: 12px; }
            .news-item { padding: 12px 14px; gap: 12px; border-radius: 12px; align-items: center; }
            .news-item-img { width: 56px; height: 56px; border-radius: 8px; flex-shrink: 0; }
            .news-item-img i { font-size: 24px; }
            .news-item-content { min-width: 0; flex: 1; }
            .news-item-content h4 { font-size: 14px; margin-bottom: 2px; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
            .news-item-content p { display: none; }
            .news-item-content .news-date { font-size: 11px; margin-bottom: 0; display: block; }
            .news-section .btn-primary { font-size: 14px !important; padding: 12px 28px !important; }
            .news-section [style*="margin-top: 40px"] { margin-top: 24px !important; }
            .section.services-section { padding: 40px 5%; }
            .section.services-section .section-title { font-size: 26px; }
            .section.services-section .section-subtitle { font-size: 15px; margin-bottom: 20px; }
            .service-card { padding: 28px 20px; }
            .service-card h3 { font-size: 18px; }
            .service-card p { font-size: 14px; }
            .service-icon { width: 56px; height: 56px; font-size: 24px; margin-bottom: 16px; }
            .btn { padding: 12px 28px; font-size: 14px; }
        }

        @media (max-width: 480px) {
            .navbar { padding: 12px 4%; }
            .logo { font-size: 20px; }
            .hero { height: 80vh; min-height: 440px; }
            .hero-title { font-size: 28px; margin-bottom: 16px; }
            .hero-desc { font-size: 15px; margin-bottom: 28px; }
            .section.news-section { padding: 28px 4%; }
            .section.news-section .section-title { font-size: 22px; }
            .section.news-section .section-subtitle { font-size: 13px; margin-bottom: 14px; }
            .news-grid { gap: 12px; margin-top: 14px; }
            .news-featured { height: 140px; border-radius: 12px; }
            .news-content-overlay { padding: 10px; }
            .news-content-overlay h3 { font-size: 14px; margin-bottom: 2px; }
            .news-content-overlay p { display: none; }
            .news-content-overlay .news-date { font-size: 10px; margin-bottom: 2px; }
            .news-list { gap: 8px; }
            .news-item { padding: 10px 12px; gap: 10px; border-radius: 10px; }
            .news-item-img { width: 44px; height: 44px; border-radius: 6px; }
            .news-item-img i { font-size: 18px; }
            .news-item-content h4 { font-size: 13px; }
            .news-item-content .news-date { font-size: 10px; }
            .news-section .btn-primary { font-size: 12px !important; padding: 10px 20px !important; }
            .news-section [style*="margin-top: 40px"] { margin-top: 16px !important; }
            .section.services-section { padding: 28px 4%; }
            .section.services-section .section-title { font-size: 22px; }
            .section.services-section .section-subtitle { font-size: 13px; margin-bottom: 14px; }
            .service-card { padding: 20px 14px; border-radius: 12px; }
            .service-card h3 { font-size: 15px; }
            .service-card p { font-size: 12px; }
            .service-icon { width: 40px; height: 40px; font-size: 18px; margin-bottom: 10px; }
            footer { padding: 24px 4%; }
        }
    </style>
</head>
<body>

    <nav class="navbar">
        <div class="logo">重庆历路行科技</div>
        <div class="nav-right">
            <ul class="nav-links">
                <li><a href="#home">首页</a></li>
                <li><a href="news.php">动态</a></li>
                <li><a href="#services">业务</a></li>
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
            <li><a href="#home" onclick="closeMobileMenu()">首页</a></li>
            <li><a href="news.php" onclick="closeMobileMenu()">动态</a></li>
            <li><a href="#services" onclick="closeMobileMenu()">业务</a></li>
            <li><a href="products.php" onclick="closeMobileMenu()">产品</a></li>
            <li><a href="http://www.cqllx365.com/ai-studio/#pricing" onclick="closeMobileMenu()">价格</a></li>
            <li><a href="about.php" onclick="closeMobileMenu()">关于</a></li>
        </ul>
    </div>

    <canvas id="bg-canvas"></canvas>

    <!-- Hero Section -->
    <section class="hero" id="home">
        <div class="hero-content">
            <h1 class="hero-title">驱动未来<br>数字创新之力</h1>
            <p class="hero-desc">重庆历路行文化科技有限责任公司，专注于提供领先的技术服务、数字化解决方案及前沿技术交流推广。</p>
            <div class="hero-btns">
                <a href="#news" class="btn btn-primary">了解最新动态</a>
            </div>
        </div>
    </section>

    <!-- 新闻动态 -->
    <section class="section news-section" id="news">
        <h2 class="section-title">最新动态</h2>
        <p class="section-subtitle">了解我们的最新资讯与行业洞察</p>
        
        <div class="news-grid">
            <?php if (!empty($latest_news)): ?>
                <!-- 特色新闻 -->
                <a href="detail.php?file=<?= $latest_news[0]['url_name'] ?>" class="news-featured">
                    <div class="news-img-placeholder">
                        <?php if ($latest_news[0]['image']): ?>
                            <img src="<?= htmlspecialchars($latest_news[0]['image']) ?>" alt="<?= htmlspecialchars($latest_news[0]['title']) ?>">
                        <?php else: ?>
                            <i class="fas fa-newspaper"></i>
                        <?php endif; ?>
                    </div>
                    <div class="news-content-overlay">
                        <span class="news-date"><?= $latest_news[0]['date'] ?></span>
                        <h3><?= htmlspecialchars($latest_news[0]['title']) ?></h3>
                        <p><?= htmlspecialchars($latest_news[0]['description']) ?></p>
                    </div>
                </a>

                <!-- 新闻列表 -->
                <div class="news-list">
                    <?php for ($i = 1; $i < count($latest_news); $i++): ?>
                        <a href="detail.php?file=<?= $latest_news[$i]['url_name'] ?>" class="news-item">
                            <div class="news-item-img">
                                <?php if ($latest_news[$i]['image']): ?>
                                    <img src="<?= htmlspecialchars($latest_news[$i]['image']) ?>" alt="<?= htmlspecialchars($latest_news[$i]['title']) ?>">
                                <?php else: ?>
                                    <i class="fas fa-file-alt"></i>
                                <?php endif; ?>
                            </div>
                            <div class="news-item-content">
                                <span class="news-date"><?= $latest_news[$i]['date'] ?></span>
                                <h4><?= htmlspecialchars($latest_news[$i]['title']) ?></h4>
                                <p><?= htmlspecialchars($latest_news[$i]['description']) ?></p>
                            </div>
                        </a>
                    <?php endfor; ?>
                </div>
            <?php else: ?>
                <p style="grid-column: 1/-1; text-align: center; color: var(--text-sub);">暂无新闻动态</p>
            <?php endif; ?>
        </div>

        <div style="text-align: center; margin-top: 40px;">
            <a href="news.php" class="btn btn-primary" style="font-size: 16px; padding: 16px 40px;">
                查看全部动态 <i class="fas fa-arrow-right" style="margin-left: 8px;"></i>
            </a>
        </div>
    </section>

    <!-- 主营业务 -->
    <section class="section services-section" id="services">
        <h2 class="section-title">主营业务</h2>
        <p class="section-subtitle">数字化时代的全方位解决方案</p>

        <div class="services-grid">
            <a href="news.php?category=招生宣传" class="service-card" style="text-decoration: none; color: inherit; display: block;">
                <div class="service-icon"><i class="fas fa-bullhorn"></i></div>
                <h3>招生宣传</h3>
                <p>精准投放 / 新媒体创意策划 / 高校品牌推广，助力院校招生影响力全面提升。</p>
            </a>
            <a href="news.php?category=智能体开发" class="service-card" style="text-decoration: none; color: inherit; display: block;">
                <div class="service-icon"><i class="fas fa-robot"></i></div>
                <h3>智能体开发</h3>
                <p>AI Agent / 大模型应用 / 智能客服系统，为企业与机构提供定制化 AI 解决方案。</p>
            </a>
            <a href="news.php?category=AI图片视频制作" class="service-card" style="text-decoration: none; color: inherit; display: block;">
                <div class="service-icon"><i class="fas fa-film"></i></div>
                <h3>AI 图片视频制作</h3>
                <p>AI 绘图 / 视频生成 / 创意内容制作，以人工智能驱动视觉内容高效生产。</p>
            </a>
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
        const isMobile = window.innerWidth < 768;
        const particleCount = isMobile ? 30 : 80;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                this.init();
            }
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

        // 鼠标交互
        window.addEventListener('mousemove', (e) => {
            if(particles.length > 0) {
                particles[0].x = e.clientX;
                particles[0].y = e.clientY;
            }
        });
    </script>
</body>
</html>