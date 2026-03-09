// Thư viện khối Woodoku đầy đủ (bao gồm khối chéo)
const allShapes = [
    // === Monomino (1 ô) ===
    { s: [[1]], color: '#ffd54f', name: 'Ô đơn', code: '1' },

    // === Domino (2 ô) ===
    { s: [[1,1]], color: '#81c784', name: 'Ngang 2', code: '2h' },
    { s: [[1],[1]], color: '#81c784', name: 'Dọc 2', code: '2v' },

    // === Chéo 2 ô ===
    { s: [[1,0],[0,1]], color: '#ffb74d', name: 'Chéo phải 2', code: '2dr' },
    { s: [[0,1],[1,0]], color: '#ffb74d', name: 'Chéo trái 2', code: '2dl' },

    // === Tromino (3 ô) ===
    { s: [[1,1,1]], color: '#64b5f6', name: 'Ngang 3', code: '3h' },
    { s: [[1],[1],[1]], color: '#64b5f6', name: 'Dọc 3', code: '3v' },

    // Hình L 4 hướng
    { s: [[1,1],[1,0]], color: '#4fc3f7', name: 'L3 trái dưới', code: '3Lld' },  // └
    { s: [[1,1],[0,1]], color: '#4fc3f7', name: 'L3 phải dưới', code: '3Lrd' },  // ┘
    { s: [[1,0],[1,1]], color: '#4fc3f7', name: 'L3 trái trên', code: '3Llu' },  // ┌
    { s: [[0,1],[1,1]], color: '#4fc3f7', name: 'L3 phải trên', code: '3Lru' },  // ┐

    // === Chéo 3 ô ===
    { s: [[1,0,0],[0,1,0],[0,0,1]], color: '#f06292', name: 'Chéo phải 3', code: '3dr' },
    { s: [[0,0,1],[0,1,0],[1,0,0]], color: '#f06292', name: 'Chéo trái 3', code: '3dl' },

    // === Tetromino (4 ô) ===
    { s: [[1,1,1,1]], color: '#42a5f5', name: 'Ngang 4', code: '4h' },
    { s: [[1],[1],[1],[1]], color: '#42a5f5', name: 'Dọc 4', code: '4v' },
    { s: [[1,1],[1,1]], color: '#66bb6a', name: 'Hình điền', code: '4s' },

    // === Chéo 4 ô ===
    { s: [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]], color: '#ff6f00', name: 'Chéo phải 4', code: '4dr' },
    { s: [[0,0,0,1],[0,0,1,0],[0,1,0,0],[1,0,0,0]], color: '#ff6f00', name: 'Chéo trái 4', code: '4dl' },

    // Chữ T 4 hướng
    { s: [[1,1,1],[0,1,0]], color: '#ba68c8', name: 'Chữ T trên', code: '4Tu' },
    { s: [[0,1,0],[1,1,1]], color: '#ba68c8', name: 'Chữ T dưới', code: '4Td' },
    { s: [[1,0],[1,1],[1,0]], color: '#ba68c8', name: 'Chữ T trái', code: '4Tl' },
    { s: [[0,1],[1,1],[0,1]], color: '#ba68c8', name: 'Chữ T phải', code: '4Tr' },

    // Chữ L 4 hướng
    { s: [[1,1,1],[1,0,0]], color: '#ffa726', name: 'Chữ L trái trên', code: '4Llu' },
    { s: [[1,0,0],[1,1,1]], color: '#ffa726', name: 'Chữ L trái dưới', code: '4Lld' },
    { s: [[1,1],[0,1],[0,1]], color: '#ffa726', name: 'Chữ L phải trên', code: '4Lru' },
    { s: [[0,1],[0,1],[1,1]], color: '#ffa726', name: 'Chữ L phải dưới', code: '4Lrd' },

    // Chữ J 4 hướng (phản chiếu của L)
    { s: [[1,1,1],[0,0,1]], color: '#ff9800', name: 'Chữ J phải trên', code: '4Jru' },
    { s: [[0,0,1],[1,1,1]], color: '#ff9800', name: 'Chữ J phải dưới', code: '4Jrd' },
    { s: [[1,1],[1,0],[1,0]], color: '#ff9800', name: 'Chữ J trái trên', code: '4Jlu' },
    { s: [[1,0],[1,0],[1,1]], color: '#ff9800', name: 'Chữ J trái dưới', code: '4Jld' },

    // Chữ Z 4 hướng
    { s: [[1,1,0],[0,1,1]], color: '#ef5350', name: 'Chữ Z phải', code: '4Zr' },
    { s: [[0,1,1],[1,1,0]], color: '#ef5350', name: 'Chữ Z trái', code: '4Zl' },
    { s: [[0,1],[1,1],[1,0]], color: '#ef5350', name: 'Chữ Z trên', code: '4Zu' },
    { s: [[1,0],[1,1],[0,1]], color: '#ef5350', name: 'Chữ Z dưới', code: '4Zd' },

    // Hình lồi 4 hướng
    { s: [[0,0,1],[1,1,1],[1,0,0]], color: '#4dd0e1', name: 'Chữ lồi phải trên', code: '4Cru' },
    { s: [[1,0,0],[1,1,1],[0,0,1]], color: '#4dd0e1', name: 'Chữ lồi trái trên', code: '4Clu' },
    { s: [[1,0],[1,1],[0,1]], color: '#4dd0e1', name: 'Chữ lồi phải dưới', code: '4Crd' },
    { s: [[0,1],[1,1],[1,0]], color: '#4dd0e1', name: 'Chữ lồi trái dưới', code: '4Cld' },

    // Hình lõm 4 hướng
    { s: [[1,0,1],[1,1,1]], color: '#ffb300', name: 'Chữ lõm dưới', code: '4Vd' },
    { s: [[1,1,1],[1,0,1]], color: '#ffb300', name: 'Chữ lõm trên', code: '4Vu' },
    { s: [[1,1],[0,1],[1,1]], color: '#ffb300', name: 'Chữ lõm trái', code: '4Vl' },
    { s: [[1,1],[1,0],[1,1]], color: '#ffb300', name: 'Chữ lõm phải', code: '4Vr' },

    // Chữ thập kiểu
    { s: [[0,1,0],[1,1,1],[0,1,0]], color: '#8e24aa', name: 'Chữ thập', code: '4+' },

    // === Pentomino (5 ô) ===
    { s: [[1,1,1,1,1]], color: '#ab47bc', name: 'Ngang 5', code: '5h' },
    { s: [[1],[1],[1],[1],[1]], color: '#ab47bc', name: 'Dọc 5', code: '5v' },

    // L lớn 4 hướng
    { s: [[1,1,1],[1,0,0],[1,0,0]], color: '#ec407a', name: 'L lớn trái trên', code: '5Llu' },
    { s: [[1,1,1],[0,0,1],[0,0,1]], color: '#ec407a', name: 'L lớn phải trên', code: '5Lru' },
    { s: [[1,0,0],[1,0,0],[1,1,1]], color: '#ec407a', name: 'L lớn trái dưới', code: '5Lld' },
    { s: [[0,0,1],[0,0,1],[1,1,1]], color: '#ec407a', name: 'L lớn phải dưới', code: '5Lrd' },

    // J dài 4 hướng
    { s: [[1,1,1,1],[0,0,0,1]], color: '#9575cd', name: 'J dài phải trên', code: '5Jru' },
    { s: [[0,1],[0,1],[0,1],[1,1]], color: '#9575cd', name: 'J dài phải dưới', code: '5Jrd' },
    { s: [[1,0,0,0],[1,1,1,1]], color: '#9575cd', name: 'J dài trái dưới', code: '5Jld' },
    { s: [[1,1],[1,0],[1,0],[1,0]], color: '#9575cd', name: 'J dài trái trên', code: '5Jlu' },

    // T lớn 4 hướng
    { s: [[1,1,1],[0,1,0],[0,1,0]], color: '#26c6da', name: 'T lớn trên', code: '5Tu' },
    { s: [[0,1,0],[0,1,0],[1,1,1]], color: '#26c6da', name: 'T lớn dưới', code: '5Td' },
    { s: [[1,0,0],[1,1,1],[1,0,0]], color: '#26c6da', name: 'T lớn trái', code: '5Tl' },
    { s: [[0,0,1],[1,1,1],[0,0,1]], color: '#26c6da', name: 'T lớn phải', code: '5Tr' },

    // L dài 4 hướng
    { s: [[1,1,1,1],[1,0,0,0]], color: '#7e57c2', name: 'L dài trái trên', code: '5LLlu' },
    { s: [[1,1,1,1],[0,0,0,1]], color: '#7e57c2', name: 'L dài phải trên', code: '5LLru' },
    { s: [[1,1],[1,0],[1,0],[1,0]], color: '#5c6bc0', name: 'L dài trái dưới', code: '5LLld' },
    { s: [[1,1],[0,1],[0,1],[0,1]], color: '#5c6bc0', name: 'L dài phải dưới', code: '5LLrd' },

    // L rộng 4 hướng
    { s: [[1,1,1],[1,1,0]], color: '#9ccc65', name: 'L rộng trái dưới', code: '5WLld' },
    { s: [[1,1,0],[1,1,1]], color: '#9ccc65', name: 'L rộng phải dưới', code: '5WLrd' },
    { s: [[0,1,1],[1,1,1]], color: '#9ccc65', name: 'L rộng phải trên', code: '5WLru' },
    { s: [[1,1,1],[0,1,1]], color: '#9ccc65', name: 'L rộng trái trên', code: '5WLlu' },

    // L cao 4 hướng
    { s: [[1,1],[1,1],[0,1]], color: '#9ccc65', name: 'L cao trái dưới', code: '5HLld' },
    { s: [[1,1],[1,1],[1,0]], color: '#9ccc65', name: 'L cao phải dưới', code: '5HLrd' },
    { s: [[0,1],[1,1],[1,1]], color: '#9ccc65', name: 'L cao trái trên', code: '5HLlu' },
    { s: [[1,0],[1,1],[1,1]], color: '#9ccc65', name: 'L cao phải trên', code: '5HLru' },

    // === Chéo 5 ô (cấp boss) ===
    { s: [[1,0,0,0,0],[0,1,0,0,0],[0,0,1,0,0],[0,0,0,1,0],[0,0,0,0,1]], color: '#e91e63', name: 'Chéo phải 5', code: '5dr' },
    { s: [[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0]], color: '#e91e63', name: 'Chéo trái 5', code: '5dl' },

    // === Khối lớn đặc biệt ===
    { s: [[1,1,1],[1,1,1]], color: '#ff7043', name: 'Hình điền béo 3x2', code: '6r' },
    { s: [[1,1],[1,1],[1,1]], color: '#ff7043', name: 'Hình điền cao 2x3', code: '6c' },
    { s: [[1,1,1],[1,1,1],[1,1,1]], color: '#f44336', name: 'Cửu cung cách', code: '9' },
];