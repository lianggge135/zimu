// 图片字幕生成器 JavaScript 实现

// DOM元素引用
const fileInput = document.getElementById('file-input');
const fileName = document.getElementById('file-name');
const subtitleHeight = document.getElementById('subtitle-height');
const fontSize = document.getElementById('font-size');
const fontColor = document.getElementById('font-color');
const fontColorValue = document.getElementById('font-color-value');
const outlineColor = document.getElementById('outline-color');
const outlineColorValue = document.getElementById('outline-color-value');
const fontFamily = document.getElementById('font-family');
const fontWeight = document.getElementById('font-weight');
const subtitleContent = document.getElementById('subtitle-content');
const previewCanvas = document.getElementById('preview-canvas');
const generateBtn = document.getElementById('generate-btn');
const saveBtn = document.getElementById('save-btn');
const statusMessage = document.getElementById('status-message');

// Canvas上下文
const ctx = previewCanvas.getContext('2d');

// 全局变量
let uploadedImage = null;
let generatedImage = null;

// 初始化函数
function init() {
    console.log('Initializing app...');
    
    // 设置Canvas初始尺寸
    previewCanvas.width = 800;
    previewCanvas.height = 600;
    
    // 绑定事件监听器
    bindEventListeners();
    
    // 初始化预览
    updatePreview();
}

// 绑定事件监听器
function bindEventListeners() {
    // 图片上传
    fileInput.addEventListener('change', handleFileUpload);
    
    // 字幕参数变化
    subtitleHeight.addEventListener('input', updatePreview);
    fontSize.addEventListener('input', updatePreview);
    fontColor.addEventListener('input', () => {
        fontColorValue.value = fontColor.value;
        updatePreview();
    });
    fontColorValue.addEventListener('input', () => {
        fontColor.value = fontColorValue.value;
        updatePreview();
    });
    outlineColor.addEventListener('input', () => {
        outlineColorValue.value = outlineColor.value;
        updatePreview();
    });
    outlineColorValue.addEventListener('input', () => {
        outlineColor.value = outlineColorValue.value;
        updatePreview();
    });
    fontFamily.addEventListener('change', updatePreview);
    fontWeight.addEventListener('change', updatePreview);
    
    // 字幕内容变化
    subtitleContent.addEventListener('input', updatePreview);
    
    // 按钮事件
    generateBtn.addEventListener('click', generateImage);
    saveBtn.addEventListener('click', saveImage);
}

// 处理图片上传
function handleFileUpload(e) {
    console.log('handleFileUpload called');
    const file = e.target.files[0];
    if (file) {
        // 显示文件名
        fileName.textContent = file.name;
        console.log('File selected:', file.name);
        
        // 读取图片
        const reader = new FileReader();
        reader.onload = (event) => {
            console.log('FileReader onload called');
            const img = new Image();
            img.onload = () => {
                console.log('Image onload called, dimensions:', img.width, 'x', img.height);
                uploadedImage = img;
                updatePreview();
            };
            img.onerror = () => {
                console.error('Error loading image');
            };
            img.src = event.target.result;
        };
        reader.onerror = () => {
            console.error('Error reading file');
        };
        reader.readAsDataURL(file);
    }
}

// 更新预览
function updatePreview() {
    // 清空Canvas
    ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    
    console.log('updatePreview called, uploadedImage:', uploadedImage);
    
    if (!uploadedImage) {
        // 如果没有上传图片，显示提示
        ctx.font = '16px Microsoft YaHei';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText('请上传图片', previewCanvas.width / 2, previewCanvas.height / 2);
        return;
    }
    
    // 获取字幕参数
    const height = parseInt(subtitleHeight.value);
    const lines = subtitleContent.value.split('\n').filter(line => line.trim() !== '');
    const totalSubtitleHeight = height * lines.length;
    
    console.log('Image dimensions:', uploadedImage.width, 'x', uploadedImage.height);
    console.log('Subtitle height per line:', height, 'lines:', lines.length, 'total:', totalSubtitleHeight);
    
    // 保存当前Canvas内容
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = uploadedImage.width;
    tempCanvas.height = uploadedImage.height;
    tempCtx.drawImage(uploadedImage, 0, 0);
    
    // 设置Canvas尺寸为图片尺寸加上字幕区域高度
    previewCanvas.width = uploadedImage.width;
    previewCanvas.height = uploadedImage.height + totalSubtitleHeight;
    
    console.log('Canvas dimensions:', previewCanvas.width, 'x', previewCanvas.height);
    
    // 绘制图片
    ctx.drawImage(uploadedImage, 0, 0);
    
    // 切割图片生成字幕背景（从图片最底部开始）
    const cutPositionY = uploadedImage.height - height; // 从图片最底部开始切割
    
    // 为每个字幕行复制完整的切割区域
    for (let i = 0; i < lines.length; i++) {
        const lineY = uploadedImage.height + i * height;
        
        // 复制图片切割区域到字幕行背景
        ctx.drawImage(
            tempCanvas,
            0, cutPositionY, uploadedImage.width, height,
            0, lineY, uploadedImage.width, height
        );
        
        // 添加灰色透明遮罩
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; // 半透明黑色遮罩
        ctx.fillRect(0, lineY, uploadedImage.width, height);
    }
    
    // 获取字幕参数
    const size = parseInt(fontSize.value);
    const color = fontColor.value;
    const outline = outlineColor.value;
    const family = fontFamily.value;
    const weight = fontWeight.value;
    const content = subtitleContent.value;
    
    // 绘制字幕
    drawSubtitle(ctx, content, { height, size, color, outline, family, weight });
}

// 绘制字幕（层叠切割感效果）
function drawSubtitle(ctx, content, settings) {
    const { height, size, color, outline, family, weight } = settings;
    const lines = content.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length === 0) return;
    
    // 字幕从图片底部开始绘制
    const startY = uploadedImage.height;
    
    // 设置字体样式
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 绘制每行字幕（层叠切割感效果：每行独立区域）
    lines.forEach((line, index) => {
        const lineStartY = startY + height * index;
        const y = lineStartY + height / 2;
        
        // 绘制文字轮廓
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2;
        ctx.strokeText(line, ctx.canvas.width / 2, y);
        
        // 绘制文字
        ctx.fillStyle = color;
        ctx.fillText(line, ctx.canvas.width / 2, y);
        
        // 绘制行分隔线（在每行底部）
        if (index < lines.length - 1) { // 最后一行不绘制分隔线
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'; // 更淡的半透明黑色分隔线
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, lineStartY + height - 0.5); // 精确对齐像素
            ctx.lineTo(ctx.canvas.width, lineStartY + height - 0.5);
            ctx.stroke();
        }
    });
}

// 生成图片
function generateImage() {
    if (!uploadedImage) {
        showStatus('请先上传图片！', 'error');
        return;
    }
    
    // 获取字幕参数
    const height = parseInt(subtitleHeight.value);
    const lines = subtitleContent.value.split('\n').filter(line => line.trim() !== '');
    const totalSubtitleHeight = height * lines.length;
    
    // 创建临时Canvas
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    // 保存原图片
    const originalCanvas = document.createElement('canvas');
    const originalCtx = originalCanvas.getContext('2d');
    originalCanvas.width = uploadedImage.width;
    originalCanvas.height = uploadedImage.height;
    originalCtx.drawImage(uploadedImage, 0, 0);
    
    // 设置Canvas尺寸为图片尺寸加上字幕区域高度
    tempCanvas.width = uploadedImage.width;
    tempCanvas.height = uploadedImage.height + totalSubtitleHeight;
    
    // 绘制图片
    tempCtx.drawImage(uploadedImage, 0, 0);
    
    // 切割图片生成字幕背景（从图片最底部开始）
    const cutPositionY = uploadedImage.height - height; // 从图片最底部开始切割
    
    // 为每个字幕行复制完整的切割区域
    for (let i = 0; i < lines.length; i++) {
        const lineY = uploadedImage.height + i * height;
        
        // 复制图片切割区域到字幕行背景
        tempCtx.drawImage(
            originalCanvas,
            0, cutPositionY, uploadedImage.width, height,
            0, lineY, uploadedImage.width, height
        );
        
        // 添加灰色透明遮罩
        tempCtx.fillStyle = 'rgba(0, 0, 0, 0.5)'; // 半透明黑色遮罩
        tempCtx.fillRect(0, lineY, uploadedImage.width, height);
    }
    
    // 获取字幕参数
    const size = parseInt(fontSize.value);
    const color = fontColor.value;
    const outline = outlineColor.value;
    const family = fontFamily.value;
    const weight = fontWeight.value;
    const content = subtitleContent.value;
    
    // 绘制字幕
    drawSubtitle(tempCtx, content, { height, size, color, outline, family, weight });
    
    // 保存生成的图片
    generatedImage = tempCanvas;
    
    // 更新预览
    previewCanvas.width = tempCanvas.width;
    previewCanvas.height = tempCanvas.height;
    ctx.drawImage(tempCanvas, 0, 0);
    
    // 启用保存按钮
    saveBtn.disabled = false;
    
    // 显示成功消息
    showStatus('字幕图片生成成功！', 'success');
}

// 保存图片
function saveImage() {
    if (!generatedImage) {
        showStatus('请先生成图片！', 'error');
        return;
    }
    
    // 创建下载链接
    const link = document.createElement('a');
    link.download = 'captioned-image.png';
    link.href = generatedImage.toDataURL();
    link.click();
    
    // 显示保存成功消息
    showStatus('图片已保存！', 'success');
}

// 显示状态消息
function showStatus(message, type = 'success') {
    statusMessage.textContent = message;
    statusMessage.style.color = type === 'success' ? '#27ae60' : '#e74c3c';
    
    // 3秒后清除消息
    setTimeout(() => {
        statusMessage.textContent = '';
    }, 3000);
}

// 页面加载完成后初始化
window.addEventListener('load', init);
