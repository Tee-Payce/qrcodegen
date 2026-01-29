let currentUrl = '';
let importedUrls = [];

function generateQR() {
    const url = document.getElementById('urlInput').value.trim();
    if (!url) {
        alert('Please enter a URL');
        return;
    }
    
    if (!isValidUrl(url)) {
        alert('Please enter a valid URL');
        return;
    }
    
    currentUrl = url;
    createQRCode(url);
}

function createQRCode(text) {
    const canvas = document.getElementById('qrCanvas');
    const size = parseInt(document.getElementById('size').value);
    const fgColor = document.getElementById('fgColor').value;
    const bgColor = document.getElementById('bgColor').value;
    const errorLevel = document.getElementById('errorLevel').value;
    const dotStyle = document.getElementById('dotStyle').value;
    const gradientType = document.getElementById('gradientType').value;
    
    try {
        // Generate basic QR first
        const qr = new QRious({
            element: canvas,
            value: text,
            size: size,
            foreground: fgColor,
            background: bgColor,
            level: errorLevel
        });
        
        // Only apply custom styling for non-square dots or gradients
        if (dotStyle !== 'square' || gradientType !== 'none') {
            applyCustomStyling(canvas, size, qr);
        }
    } catch (error) {
        console.error(error);
        alert('Error generating QR code');
    }
}

function applyCustomStyling(canvas, size, qrInstance) {
    const ctx = canvas.getContext('2d');
    const dotStyle = document.getElementById('dotStyle').value;
    const gradientType = document.getElementById('gradientType').value;
    const fgColor = document.getElementById('fgColor').value;
    const gradientColor2 = document.getElementById('gradientColor2').value;
    const bgColor = document.getElementById('bgColor').value;
    
    // Get QR data
    const tempCanvas = document.createElement('canvas');
    const tempQr = new QRious({
        element: tempCanvas,
        value: qrInstance.value,
        size: size,
        foreground: '#000000',
        background: '#ffffff'
    });
    
    const tempCtx = tempCanvas.getContext('2d');
    const imageData = tempCtx.getImageData(0, 0, size, size);
    const data = imageData.data;
    
    // Clear main canvas
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
    
    // Create gradient if selected
    let fillStyle = fgColor;
    if (gradientType === 'linear') {
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        gradient.addColorStop(0, fgColor);
        gradient.addColorStop(1, gradientColor2);
        fillStyle = gradient;
    } else if (gradientType === 'radial') {
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, fgColor);
        gradient.addColorStop(1, gradientColor2);
        fillStyle = gradient;
    }
    
    ctx.fillStyle = fillStyle;
    
    // Apply styling while preserving QR structure
    const moduleSize = Math.floor(size / 25); // More accurate module detection
    
    for (let y = 0; y < size; y += moduleSize) {
        for (let x = 0; x < size; x += moduleSize) {
            const centerX = Math.min(x + moduleSize/2, size-1);
            const centerY = Math.min(y + moduleSize/2, size-1);
            const index = (Math.floor(centerY) * size + Math.floor(centerX)) * 4;
            
            // Check if this area is dark (QR module)
            if (index < data.length && data[index] < 128) {
                const actualX = x + moduleSize/2;
                const actualY = y + moduleSize/2;
                const actualSize = moduleSize * 0.9; // Slightly smaller to maintain gaps
                
                drawModule(ctx, actualX, actualY, actualSize, dotStyle);
            }
        }
    }
}

function drawModule(ctx, x, y, size, style) {
    const halfSize = size / 2;
    
    ctx.save();
    ctx.translate(x, y);
    
    switch (style) {
        case 'circle':
            ctx.beginPath();
            ctx.arc(0, 0, halfSize, 0, 2 * Math.PI);
            ctx.fill();
            break;
            
        case 'diamond':
            ctx.beginPath();
            ctx.moveTo(0, -halfSize);
            ctx.lineTo(halfSize, 0);
            ctx.lineTo(0, halfSize);
            ctx.lineTo(-halfSize, 0);
            ctx.closePath();
            ctx.fill();
            break;
            
        case 'heart':
            drawHeart(ctx, halfSize * 0.8);
            break;
            
        default: // square
            ctx.fillRect(-halfSize, -halfSize, size, size);
    }
    
    ctx.restore();
}

function drawHeart(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.5, -size * 0.8, 0, -size * 0.2);
    ctx.bezierCurveTo(size * 0.5, -size * 0.8, size, -size * 0.3, 0, size * 0.3);
    ctx.fill();
}

function updateQR() {
    const sizeSlider = document.getElementById('size');
    document.getElementById('sizeValue').textContent = sizeSlider.value + 'px';
    
    if (currentUrl) {
        createQRCode(currentUrl);
    }
}

function importUrls() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        const urls = parseUrls(content);
        
        if (urls.length === 0) {
            alert('No valid URLs found in the file');
            return;
        }
        
        importedUrls = urls;
        displayUrlList();
        
        if (urls.length > 0) {
            document.getElementById('urlInput').value = urls[0];
            generateQR();
        }
    };
    
    reader.readAsText(file);
}

function parseUrls(content) {
    const lines = content.split('\n');
    const urls = [];
    
    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed && isValidUrl(trimmed)) {
            urls.push(trimmed);
        }
    });
    
    return urls;
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function displayUrlList() {
    const urlsList = document.getElementById('urlsList');
    urlsList.innerHTML = '';
    
    importedUrls.forEach((url, index) => {
        const urlItem = document.createElement('div');
        urlItem.className = 'url-item';
        urlItem.innerHTML = `
            <span>${url}</span>
            <button onclick="selectUrl('${url}')">Generate QR</button>
        `;
        urlsList.appendChild(urlItem);
    });
}

function selectUrl(url) {
    document.getElementById('urlInput').value = url;
    currentUrl = url;
    createQRCode(url);
}

function downloadQR() {
    if (!currentUrl) {
        alert('Please generate a QR code first');
        return;
    }
    
    const canvas = document.getElementById('qrCanvas');
    const link = document.createElement('a');
    link.download = `qr-${sanitizeFilename(currentUrl)}.png`;
    link.href = canvas.toDataURL();
    link.click();
}

function downloadAll() {
    if (importedUrls.length === 0) {
        alert('No URLs imported');
        return;
    }
    
    let downloadCount = 0;
    const totalUrls = importedUrls.length;
    
    importedUrls.forEach((url, index) => {
        setTimeout(() => {
            createQRCode(url);
            
            setTimeout(() => {
                const canvas = document.getElementById('qrCanvas');
                const link = document.createElement('a');
                link.download = `qr-${index + 1}-${sanitizeFilename(url)}.png`;
                link.href = canvas.toDataURL();
                link.click();
                
                downloadCount++;
                if (downloadCount === totalUrls) {
                    alert(`Downloaded ${totalUrls} QR codes`);
                    if (importedUrls.length > 0) {
                        selectUrl(importedUrls[0]);
                    }
                }
            }, 100);
        }, index * 200);
    });
}

function sanitizeFilename(url) {
    return url.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 50);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('size').addEventListener('input', updateQR);
    
    // Generate sample QR on load
    document.getElementById('urlInput').value = 'https://example.com';
    generateQR();
});