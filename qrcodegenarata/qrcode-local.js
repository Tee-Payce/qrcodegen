// Simple QR Code generator using canvas
function generateQRMatrix(text, errorCorrectionLevel = 'M') {
    // Simple QR implementation - basic version
    const size = 21; // Version 1 QR code
    const matrix = Array(size).fill().map(() => Array(size).fill(0));
    
    // Add finder patterns (corners)
    addFinderPattern(matrix, 0, 0);
    addFinderPattern(matrix, size - 7, 0);
    addFinderPattern(matrix, 0, size - 7);
    
    // Add timing patterns
    for (let i = 8; i < size - 8; i++) {
        matrix[6][i] = (i % 2 === 0) ? 1 : 0;
        matrix[i][6] = (i % 2 === 0) ? 1 : 0;
    }
    
    // Simple data encoding (basic implementation)
    const data = encodeData(text);
    let dataIndex = 0;
    
    // Fill data in zigzag pattern
    for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--; // Skip timing column
        
        for (let row = size - 1; row >= 0; row--) {
            for (let c = 0; c < 2; c++) {
                const currentCol = col - c;
                if (matrix[row][currentCol] === 0 && dataIndex < data.length) {
                    matrix[row][currentCol] = data[dataIndex] === '1' ? 1 : 0;
                    dataIndex++;
                }
            }
        }
    }
    
    return matrix;
}

function addFinderPattern(matrix, startRow, startCol) {
    const pattern = [
        [1,1,1,1,1,1,1],
        [1,0,0,0,0,0,1],
        [1,0,1,1,1,0,1],
        [1,0,1,1,1,0,1],
        [1,0,1,1,1,0,1],
        [1,0,0,0,0,0,1],
        [1,1,1,1,1,1,1]
    ];
    
    for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
            if (startRow + i < matrix.length && startCol + j < matrix[0].length) {
                matrix[startRow + i][startCol + j] = pattern[i][j];
            }
        }
    }
}

function encodeData(text) {
    // Simple binary encoding
    let binary = '';
    for (let i = 0; i < text.length; i++) {
        binary += text.charCodeAt(i).toString(2).padStart(8, '0');
    }
    
    // Pad to fill QR code capacity
    while (binary.length < 152) { // Approximate capacity for version 1
        binary += '0';
    }
    
    return binary;
}

// QRCode object to match the library API
const QRCode = {
    toCanvas: function(canvas, text, options, callback) {
        try {
            const matrix = generateQRMatrix(text);
            const ctx = canvas.getContext('2d');
            const size = options.width || 200;
            const moduleSize = size / matrix.length;
            
            canvas.width = size;
            canvas.height = size;
            
            // Clear canvas
            ctx.fillStyle = options.color?.light || '#ffffff';
            ctx.fillRect(0, 0, size, size);
            
            // Draw QR modules
            ctx.fillStyle = options.color?.dark || '#000000';
            
            for (let row = 0; row < matrix.length; row++) {
                for (let col = 0; col < matrix[row].length; col++) {
                    if (matrix[row][col] === 1) {
                        ctx.fillRect(
                            col * moduleSize,
                            row * moduleSize,
                            moduleSize,
                            moduleSize
                        );
                    }
                }
            }
            
            if (callback) callback(null);
        } catch (error) {
            if (callback) callback(error);
        }
    }
};