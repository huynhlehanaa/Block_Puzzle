// ===== Board state, variables, and core logic =====

    const boardSize = 8;
    const boardElement = document.getElementById('board');
    const piecesArea = document.getElementById('pieces-area');
    let boardState = Array(8).fill().map(() => Array(8).fill(0));
    let dragOffset = { r: 0, c: 0 };
    let currentShape = null;

    let isDragging = false;
    let draggedPiece = null;
    let ghostElement = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let pieceStartX = 0;
    let pieceStartY = 0;

    // Cache đo đạc trong lúc kéo để tránh reflow liên tục
    let _dragBoardRect = null;
    let _dragCellPitch = null; // khoảng cách giữa 2 ô (bao gồm gap)
    let _ghostRAF = 0;
    let _ghostLastPos = null;

    function getBoardCellPitch() {
        // ưu tiên đo trực tiếp từ DOM để không phụ thuộc magic-number 47
        const cells = boardElement.children;
        if (!cells || cells.length < 2) return 47;
        const r0 = cells[0].getBoundingClientRect();
        const r1 = cells[1].getBoundingClientRect();
        const pitch = Math.round(Math.abs(r1.left - r0.left)) || Math.round(r0.width) || 47;
        return pitch;
    }

    // ===== Biến hệ thống tính điểm =====
    let streakCount = 0; // Số lượt xóa liên tiếp
    let lastMoveCleared = false; // Bước trước có xóa hay không

    // Thêm sau let moveHistory = [];:

    let aiSolution = null; // Lưu giải pháp AI tìm được

    // Bảng điểm Combo (Giá trị chính thức Block Blast)
    const comboBonus = {
        1: 20,
        2: 30,
        3: 40,
        4: 50,
        5: 60,
        6: 70,
        7: 80,
        8: 90,
        9: 100
    };

    // ===== Khu vực hàm công cụ =====
    // Sao chép sâu bàn cờ
    function cloneBoard(board) {
        return board.map(row => [...row]);
    }

    // Sao chép sâu khối
    function cloneShape(shapeObj) {
        return {
            s: shapeObj.s.map(row => [...row]),
            color: shapeObj.color,
            name: shapeObj.name
        };
    }

    // Kiểm tra bàn cờ (hỗ trợ bàn cờ tùy chỉnh)
    function canPlaceOnBoard(shape, r, c, board) {
        return shape.every((row, i) => row.every((val, j) =>
            !val || (r+i >= 0 && r+i < boardSize && c+j >= 0 && c+j < boardSize && !board[r+i][c+j])
        ));
    }

    // Kiểm tra khối đơn có vị trí đặt hay không
    function hasValidPlacement(shape, board) {
        for(let r = 0; r < boardSize; r++) {
            for(let c = 0; c < boardSize; c++) {
                if(canPlaceOnBoard(shape, r, c, board)) {
                    return true;
                }
            }
        }
        return false;
    }

    // Mô phỏng đặt khối
    function simulatePlace(shape, r, c, board) {
        const newBoard = cloneBoard(board);
        shape.forEach((row, i) => {
            row.forEach((val, j) => {
                if(val) newBoard[r+i][c+j] = 1;
            });
        });
        return newBoard;
    }

    // ===== Logic xóa hoàn chỉnh chính xác =====
    function simulateLineClear(board) {
        let currentBoard = cloneBoard(board);
        let iteration = 0;
        const maxIterations = 20; // Ngăn vòng lặp vô tận

        while (iteration < maxIterations) {
            iteration++;

            // 🔑 Quan trọng: Mỗi vòng phải "kiểm tra đồng thời" tất cả hàng và cột
            const rowsToClear = [];
            const colsToClear = [];

            // 1️⃣ Tìm tất cả hàng cần xóa
            for (let r = 0; r < boardSize; r++) {
                if (currentBoard[r].every(v => v)) {
                    rowsToClear.push(r);
                }
            }

            // 2️⃣ Tìm tất cả cột cần xóa
            for (let c = 0; c < boardSize; c++) {
                if (currentBoard.every(row => row[c])) {
                    colsToClear.push(c);
                }
            }

            // 3️⃣ Nếu không có gì để xóa, kết thúc vòng lặp
            if (rowsToClear.length === 0 && colsToClear.length === 0) {
                break;
            }

            // 4️⃣ Thực hiện xóa (tạo bàn cờ mới)
            const newBoard = [];

            // 🔑 Sửa quan trọng: Kiểm tra từng ô có trong hàng hoặc cột cần xóa
            for (let r = 0; r < boardSize; r++) {
                newBoard[r] = [];
                for (let c = 0; c < boardSize; c++) {
                    // Nếu ô này trong hàng hoặc cột cần xóa, đặt về 0
                    if (rowsToClear.includes(r) || colsToClear.includes(c)) {
                        newBoard[r][c] = 0;
                    } else {
                        // Ngược lại giữ nguyên giá trị
                        newBoard[r][c] = currentBoard[r][c];
                    }
                }
            }

            currentBoard = newBoard;
        }

        // ✅ Chỉ hiển thị cảnh báo trong trường hợp bất thường (tùy chọn, có thể xóa)
        if (iteration >= maxIterations) {
            console.warn('⚠️ Vòng lặp xóa đạt giới hạn, có thể có vấn đề logic');
        }

        return currentBoard;
    }

    // Tính mật độ bàn cờ
    function getBoardDensity() {
        const filled = boardState.flat().filter(v => v).length;
        return filled / (boardSize * boardSize);
    }

    // So sánh hai bàn cờ có giống nhau
    function boardsEqual(board1, board2) {
        for(let r = 0; r < 8; r++) {
            for(let c = 0; c < 8; c++) {
                if(board1[r][c] !== board2[r][c]) return false;
            }
        }
        return true;
    }

    // Xáo trộn mảng
    function shuffle(array) {
        const arr = [...array];
        for(let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // Lấy ngẫu nhiên khối nhỏ
    function getRandomSmallShape() {
        const smallShapes = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area <= 3;
        });
        const shape = smallShapes[Math.floor(Math.random() * smallShapes.length)];
        return cloneShape(shape);
    }

    // Lấy ngẫu nhiên khối lớn
    function getRandomBigShape() {
        const bigShapes = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= 5;
        });
        const shape = bigShapes[Math.floor(Math.random() * bigShapes.length)];
        return cloneShape(shape);
    }

    function calculateScore(clearedLines) {
        if (clearedLines === 0) {
            streakCount = 0; // Ngắt combo
            lastMoveCleared = false;
            return 0;
        }

        // Điểm cơ bản: mỗi dòng 8 ô × 10 điểm
        const basePoints = clearedLines * 8 * 10;

        // Điểm thưởng Combo
        const bonus = comboBonus[Math.min(clearedLines, 9)] || 100;

        // Streak Hệ số combo (mỗi vòng liên tiếp +5%）
        streakCount++;
        const streakMultiplier = 1 + (streakCount - 1) * 0.05;

        lastMoveCleared = true;

        // Tổng điểm = (Điểm cơ bản +  điểm thưởng Combo) × Hệ số streak
        return Math.floor((basePoints + bonus) * streakMultiplier);
    }

    function getClearedLineCount(boardBefore, boardAfter) {
        let count = 0;

        // Kiểm tra hàng
        for(let r = 0; r < 8; r++) {
            const wasFull = boardBefore[r].every(v => v);
            const nowEmpty = boardAfter[r].every(v => !v);
            if(wasFull && nowEmpty) count++;
        }

        // Kiểm tra cột
        for(let c = 0; c < 8; c++) {
            const wasFull = boardBefore.every(row => row[c]);
            const nowEmpty = boardAfter.every(row => !row[c]);
            if(wasFull && nowEmpty) count++;
        }

        return count;
    }


    function getBoardFullLines() {
        let count = 0;
        for(let i=0; i<boardSize; i++) {
            if(boardState[i].every(v => v)) count++;
            let colFull = true;
            for (let r = 0; r < boardSize; r++) {
                if (!boardState[r][i]) { colFull = false; break; }
            }
            if (colFull) count++;
        }
        return count;
    }

    // Tìm hàm canPlace ban đầu, thay đổi thành:
    function canPlace(shape, r, c) {
        return canPlaceOnBoard(shape, r, c, boardState);
    }

    function place(shapeObj, r, c, currentPieces) {
        // Ghi lại trạng thái trước khi đặt (bao gồm các khối chờ chọn)
        recordMove(shapeObj.name, r, c, shapeObj.s, 0, currentPieces);

        shapeObj.s.forEach((row, i) => row.forEach((val, j) => {
            if(val) {
                boardState[r+i][c+j] = 1;
                const cell = boardElement.children[(r+i)*boardSize+(c+j)];
                cell.classList.add('filled');
                cell.style.backgroundColor = shapeObj.color;
            }
        }));
    }

    function checkAndClear() {
        let rs = [], cs = [];
        for(let i=0; i<boardSize; i++) {
            if(boardState[i].every(v => v)) rs.push(i);
            let colFull = true;
            for (let r = 0; r < boardSize; r++) {
                if (!boardState[r][i]) { colFull = false; break; }
            }
            if (colFull) cs.push(i);
        }

        const clearedCount = rs.length + cs.length;

        rs.forEach(r => {
            boardState[r] = Array(boardSize).fill(0);
            for(let c=0; c<boardSize; c++) resetCell(r, c);
        });
        cs.forEach(c => {
            for(let r=0; r<boardSize; r++) {
                boardState[r][c] = 0;
                resetCell(r, c);
            }
        });

        // Sử dụng hệ thống tính điểm mới
        const earnedPoints = calculateScore(clearedCount);
        const currentScore = parseInt(document.getElementById('score').innerText);
        document.getElementById('score').innerText = currentScore + earnedPoints;

        // Hiển thị điểm số nhận được (tùy chọn, có thể không thêm)
        if (earnedPoints > 0 && clearedCount > 0) {
            showScorePopup(earnedPoints, clearedCount);
        }

        // Cập nhật số dòng xóa và điểm số được ghi trong lần cuối
        if (moveHistory.length > 0) {
            moveHistory[moveHistory.length - 1].clearedLines = clearedCount;
            moveHistory[moveHistory.length - 1].earnedPoints = earnedPoints;
        }
    }

    // ===== Tùy chọn: Hiển thị hiệu ứng bật lên điểm số nhận được =====
    function showScorePopup(points, lines) {
        const popup = document.createElement('div');
        const comboText = lines > 1 ? ` COMBO x${lines}!` : '';
        const streakText = streakCount > 1 ? ` 🔥${streakCount} STREAK` : '';
        popup.textContent = `+${points}${comboText}${streakText}`;
        popup.style.cssText = `
        position: fixed;
        top: 40%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 36px;
        font-weight: bold;
        color: #FFD700;
        text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
        pointer-events: none;
        z-index: 9999;
        animation: scorePopup 1.2s ease-out forwards;
    `;
        document.body.appendChild(popup);

        setTimeout(() => popup.remove(), 1200);
    }

    // === Hệ thống lịch sử thao tác ===
    let moveHistory = []; // Lưu lịch sử thao tác mỗi bước

    // Ghi lại thao tác mỗi bước (bao gồm ba khối chờ chọn hiện tại)
    function recordMove(shapeName, row, col, shapeData, clearedLines, currentPieces) {
        const boardSnapshot = boardState.map(row => [...row]); // Sao chép sâu trạng thái bàn cờ

        // Ghi lại màu sắc của từng ô trên bàn cờ hiện tại
        const colorSnapshot = [];
        Array.from(boardElement.children).forEach((cell, idx) => {
            colorSnapshot[idx] = cell.style.backgroundColor || null;
        });

        moveHistory.push({
            shapeName,
            row,
            col,
            shapeData,
            clearedLines,
            boardBefore: boardSnapshot,
            colorBefore: colorSnapshot,
            piecesBefore: currentPieces, // Lưu ba khối lúc đó
            score: parseInt(document.getElementById('score').innerText)
        });
    }

    // Lấy dữ liệu các khối chờ chọn hiện tại
    function getCurrentPieces() {
        const pieces = [];
        Array.from(piecesArea.children).forEach(container => {
            // ✅ Ưu tiên lấy trực tiếp từ dataset (nhanh và chính xác hơn nhiều so với "đọc lại" từ DOM)
            let shape = null;
            try {
                shape = container.dataset.shape ? JSON.parse(container.dataset.shape) : null;
            } catch (err) {
                shape = null;
            }
            if (!shape) return;

            const firstCell = container.querySelector('.p-cell');
            const color = firstCell?.style?.backgroundColor || '#81c784';

            // Tìm tên khối tương ứng dựa trên hình dạng
            const shapeObj = allShapes.find(s => JSON.stringify(s.s) === JSON.stringify(shape));

            pieces.push({
                s: shape,
                color: color,
                name: shapeObj ? shapeObj.name : 'Khối không xác định'
            });
        });
        return pieces;
    }

    // Khôi phục các khối chờ chọn
    function restorePieces(pieces) {
        piecesArea.innerHTML = '';

        pieces.forEach((shapeObj, i) => {
            const container = document.createElement('div');
            container.className = 'piece-container';
            // ❌ Xóa bỏ container.draggable = true;

            container.dataset.shape = JSON.stringify(shapeObj.s);

            // Tính kích thước thực tế của khối
            const width = shapeObj.s[0].length * 45;
            const height = shapeObj.s.length * 45;
            container.style.width = width + 'px';
            container.style.height = height + 'px';

            shapeObj.s.forEach((row, r) => {
                row.forEach((cell, c) => {
                    if(cell) {
                        const div = document.createElement('div');
                        div.className = 'p-cell filled';
                        div.style.backgroundColor = shapeObj.color;
                        div.style.left = (c * 45) + 'px';
                        div.style.top = (r * 45) + 'px';
                        // ❌ Xóa bỏ div.onmousedown
                        container.appendChild(div);
                    }
                });
            });

            // ✅ Sử dụng hệ thống kéo thả mới
            setupPieceDragging(container, shapeObj);

            piecesArea.appendChild(container);
        });
    }

    // Chức năng hoàn tác
    function undoMove() {
        if (moveHistory.length === 0) {
            showNotification('Không có thao tác có thể hoàn tác!', 'warning');
            return;
        }

        const lastMove = moveHistory.pop();

        // Khôi phục trạng thái bàn cờ
        boardState = lastMove.boardBefore.map(row => [...row]);

        // ✅ Đồng thời cập nhật initialBoardState (quan trọng!)
        window.initialBoardState = boardState.map(row => [...row]);
        console.log('💾 Sau khi hoàn tác đã cập nhật trạng thái bàn cờ khởi tạo');

        // Vẽ lại bàn cờ (bao gồm màu sắc)
        Array.from(boardElement.children).forEach((cell, idx) => {
            const r = Math.floor(idx / 8);
            const c = idx % 8;
            if (boardState[r][c]) {
                cell.classList.add('filled');
                cell.style.backgroundColor = lastMove.colorBefore[idx] || '#81c784';
            } else {
                cell.classList.remove('filled');
                cell.style.backgroundColor = '';
            }
        });

        // Khôi phục điểm số
        document.getElementById('score').innerText = lastMove.score;

        // Khôi phục các khối chờ chọn
        restorePieces(lastMove.piecesBefore);

        // ✅ Cập nhật dữ liệu khối
        window.currentRoundPieces = lastMove.piecesBefore.map(p => ({
            shape: JSON.parse(JSON.stringify(p.s)),
            color: p.color
        }));

        // ✅ Xóa sạch ghi nhận đặt vòng này (vì đã hoàn tác)
        window.currentRoundPlacements = [];
    }

    // Hàm chuyển đổi tọa độ
    function toNotation(row, col) {
        const colLetter = String.fromCharCode(65 + col); // 0=A, 1=B...
        const rowNumber = row + 1; // 0=1, 1=2...
        return `${colLetter}${rowNumber}`;
    }


    function resetCell(r, c) {
        const cell = boardElement.children[r*8+c];
        cell.classList.remove('filled');
        cell.style.backgroundColor = '';
    }
