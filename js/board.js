// ===== Board state, variables, and core logic =====

    const boardSize = 8;
    const CELL_SIZE = 45;
    const boardElement = document.getElementById('board');
    const piecesArea = document.getElementById('pieces-area');
    let boardState = Array(boardSize).fill().map(() => Array(boardSize).fill(0));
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
    let _dragCellPitch = null;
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
    let streakCount = 0;
    let lastMoveCleared = false;
    let aiSolution = null;

    const comboBonus = {
        1: 20, 2: 30, 3: 40, 4: 50, 5: 60,
        6: 70, 7: 80, 8: 90, 9: 100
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

    function simulateLineClear(board) {
        let currentBoard = cloneBoard(board);
        const maxIterations = 20;

        for (let iteration = 0; iteration < maxIterations; iteration++) {
            const rowsToClear = [];
            const colsToClear = [];

            for (let r = 0; r < boardSize; r++) {
                if (currentBoard[r].every(v => v)) rowsToClear.push(r);
            }
            for (let c = 0; c < boardSize; c++) {
                if (currentBoard.every(row => row[c])) colsToClear.push(c);
            }

            if (rowsToClear.length === 0 && colsToClear.length === 0) break;

            const newBoard = [];
            for (let r = 0; r < boardSize; r++) {
                newBoard[r] = [];
                for (let c = 0; c < boardSize; c++) {
                    newBoard[r][c] = (rowsToClear.includes(r) || colsToClear.includes(c))
                        ? 0 : currentBoard[r][c];
                }
            }
            currentBoard = newBoard;
        }

        return currentBoard;
    }

    // Tính mật độ bàn cờ
    function getBoardDensity() {
        const filled = boardState.flat().filter(v => v).length;
        return filled / (boardSize * boardSize);
    }

    function boardsEqual(board1, board2) {
        for(let r = 0; r < boardSize; r++) {
            for(let c = 0; c < boardSize; c++) {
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
            streakCount = 0;
            lastMoveCleared = false;
            return 0;
        }

        const basePoints = clearedLines * boardSize * 10;
        const bonus = comboBonus[Math.min(clearedLines, 9)] || 100;
        streakCount++;
        const streakMultiplier = 1 + (streakCount - 1) * 0.05;
        lastMoveCleared = true;

        return Math.floor((basePoints + bonus) * streakMultiplier);
    }

    function getClearedLineCount(boardBefore, boardAfter) {
        let count = 0;
        for(let r = 0; r < boardSize; r++) {
            if(boardBefore[r].every(v => v) && boardAfter[r].every(v => !v)) count++;
        }
        for(let c = 0; c < boardSize; c++) {
            if(boardBefore.every(row => row[c]) && boardAfter.every(row => !row[c])) count++;
        }
        return count;
    }

    function getBoardFullLines() {
        let count = 0;
        for(let i = 0; i < boardSize; i++) {
            if(boardState[i].every(v => v)) count++;
            if(boardState.every(row => row[i])) count++;
        }
        return count;
    }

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
        for(let i = 0; i < boardSize; i++) {
            if(boardState[i].every(v => v)) rs.push(i);
            if(boardState.every(row => row[i])) cs.push(i);
        }

        const clearedCount = rs.length + cs.length;

        rs.forEach(r => {
            boardState[r] = Array(boardSize).fill(0);
            for(let c = 0; c < boardSize; c++) resetCell(r, c);
        });
        cs.forEach(c => {
            for(let r = 0; r < boardSize; r++) {
                boardState[r][c] = 0;
                resetCell(r, c);
            }
        });

        const earnedPoints = calculateScore(clearedCount);
        const currentScore = parseInt(document.getElementById('score').innerText);
        document.getElementById('score').innerText = currentScore + earnedPoints;

        if (earnedPoints > 0 && clearedCount > 0) {
            showScorePopup(earnedPoints, clearedCount);
        }

        if (moveHistory.length > 0) {
            moveHistory[moveHistory.length - 1].clearedLines = clearedCount;
            moveHistory[moveHistory.length - 1].earnedPoints = earnedPoints;
        }
    }

    function showScorePopup(points, lines) {
        const popup = document.createElement('div');
        const comboText = lines > 1 ? ` COMBO x${lines}!` : '';
        const streakText = streakCount > 1 ? ` 🔥${streakCount} STREAK` : '';
        popup.textContent = `+${points}${comboText}${streakText}`;
        popup.className = 'score-popup';
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 1200);
    }

    let moveHistory = [];

    function recordMove(shapeName, row, col, shapeData, clearedLines, currentPieces) {
        const boardSnapshot = boardState.map(row => [...row]);
        const colorSnapshot = Array.from(boardElement.children).map(
            cell => cell.style.backgroundColor || null
        );

        moveHistory.push({
            shapeName, row, col, shapeData, clearedLines,
            boardBefore: boardSnapshot,
            colorBefore: colorSnapshot,
            piecesBefore: currentPieces,
            score: parseInt(document.getElementById('score').innerText)
        });
    }

    // Pre-built shape lookup map for O(1) name resolution
    const shapeNameMap = new Map(
        allShapes.map(s => [JSON.stringify(s.s), s.name])
    );

    function getCurrentPieces() {
        const pieces = [];
        Array.from(piecesArea.children).forEach(container => {
            let shape = null;
            try {
                shape = container.dataset.shape ? JSON.parse(container.dataset.shape) : null;
            } catch (err) {
                return;
            }
            if (!shape) return;

            const firstCell = container.querySelector('.p-cell');
            const color = firstCell?.style?.backgroundColor || '#81c784';
            const name = shapeNameMap.get(JSON.stringify(shape)) || 'Khối không xác định';

            pieces.push({ s: shape, color, name });
        });
        return pieces;
    }

    // Shared piece container factory — eliminates 4x duplication
    function createPieceContainer(shapeObj) {
        const container = document.createElement('div');
        container.className = 'piece-container';
        container.dataset.shape = JSON.stringify(shapeObj.s);
        container.style.width = (shapeObj.s[0].length * CELL_SIZE) + 'px';
        container.style.height = (shapeObj.s.length * CELL_SIZE) + 'px';

        shapeObj.s.forEach((row, r) => {
            row.forEach((cell, c) => {
                if (cell) {
                    const div = document.createElement('div');
                    div.className = 'p-cell filled';
                    div.style.backgroundColor = shapeObj.color;
                    div.style.left = (c * CELL_SIZE) + 'px';
                    div.style.top = (r * CELL_SIZE) + 'px';
                    container.appendChild(div);
                }
            });
        });

        setupPieceDragging(container, shapeObj);
        return container;
    }

    function restorePieces(pieces) {
        piecesArea.innerHTML = '';
        pieces.forEach(shapeObj => {
            piecesArea.appendChild(createPieceContainer(shapeObj));
        });
    }

    function undoMove() {
        if (moveHistory.length === 0) {
            showNotification('Không có thao tác có thể hoàn tác!', 'warning');
            return;
        }

        const lastMove = moveHistory.pop();
        boardState = lastMove.boardBefore.map(row => [...row]);
        window.initialBoardState = boardState.map(row => [...row]);

        Array.from(boardElement.children).forEach((cell, idx) => {
            const r = Math.floor(idx / boardSize);
            const c = idx % boardSize;
            if (boardState[r][c]) {
                cell.classList.add('filled');
                cell.style.backgroundColor = lastMove.colorBefore[idx] || '#81c784';
            } else {
                cell.classList.remove('filled');
                cell.style.backgroundColor = '';
            }
        });

        document.getElementById('score').innerText = lastMove.score;
        restorePieces(lastMove.piecesBefore);

        window.currentRoundPieces = lastMove.piecesBefore.map(p => ({
            shape: JSON.parse(JSON.stringify(p.s)),
            color: p.color
        }));
        window.currentRoundPlacements = [];
    }

    function toNotation(row, col) {
        return `${String.fromCharCode(65 + col)}${row + 1}`;
    }

    function resetCell(r, c) {
        const cell = boardElement.children[r * boardSize + c];
        cell.classList.remove('filled');
        cell.style.backgroundColor = '';
    }