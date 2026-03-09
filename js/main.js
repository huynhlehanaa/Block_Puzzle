// ===== Main game logic and initialization =====

    // ===== Kiểm tra trò chơi kết thúc =====
    function isGameOver() {
        const pieces = getCurrentPieces();
        const gameOver = pieces.every(piece => !hasValidPlacement(piece.s, boardState));

        if (gameOver) {
            // ✅ Xử lý kết thúc trò chơi chế độ bình thường
            {
                setTimeout(() => {
                    if (gameSettings.getShowDeadlockReview()) {
                        // Hiển thị phân tích tàn cuộc
                        showGameOverPanel();
                    } else {
                        // Trực tiếp hiển thị kết thúc trò chơi
                        showSimpleGameOver();
                    }
                }, 100);
            }
        }

        return gameOver;
    }

    function init() {
        const boardMode = gameSettings.getBoardMode();

        for(let r=0; r<boardSize; r++) {
            for(let c=0; c<boardSize; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';

                let shouldFill = false;

                if (boardMode === 'random') {
                    // Chế độ ngẫu nhiên - khoảng 20% mật độ
                    shouldFill = Math.random() < 0.2 && (r>3 || c>3);
                } else if (boardMode === 'endgame') {
                    // Chế độ tàn cuộc - trước tiên điền ngẫu nhiên 65%
                    shouldFill = Math.random() < 0.65;
                }
                // boardMode === 'empty' không điền bất kỳ khối nào

                if(shouldFill) {
                    boardState[r][c] = 1;
                    cell.classList.add('filled');
                    cell.style.backgroundColor = allShapes[Math.floor(Math.random()*allShapes.length)].color;
                }

                boardElement.appendChild(cell);
            }
        }

        // Chế độ tàn cuộc: trước tiên xóa hàng/cột đầy, sau đó tạo khối khó
        if (boardMode === 'endgame') {
            // Xóa tất cả hàng/cột đầy
            clearLinesOnInit();

            // Sử dụng chiến lược tạo khối khó
            renderChallengingPieces();
        } else {
            // Các chế độ khác sử dụng tạo khối bình thường
            renderNewPieces();
        }
    }

    // Khởi tạo xóa hàng/cột đầy
    function clearLinesOnInit() {
        const cells = boardElement.children;
        let cleared = false;

        do {
            cleared = false;
            const linesToClear = [];

            // Kiểm tra hàng đầy
            for(let r=0; r<boardSize; r++) {
                let rowFull = true;
                for(let c=0; c<boardSize; c++) {
                    if(boardState[r][c] === 0) {
                        rowFull = false;
                        break;
                    }
                }
                if(rowFull) {
                    linesToClear.push({type: 'row', index: r});
                    cleared = true;
                }
            }

            // Kiểm tra cột đầy
            for(let c=0; c<boardSize; c++) {
                let colFull = true;
                for(let r=0; r<boardSize; r++) {
                    if(boardState[r][c] === 0) {
                        colFull = false;
                        break;
                    }
                }
                if(colFull) {
                    linesToClear.push({type: 'col', index: c});
                    cleared = true;
                }
            }

            // Xóa hàng và cột đầy
            linesToClear.forEach(line => {
                if(line.type === 'row') {
                    for(let c=0; c<boardSize; c++) {
                        boardState[line.index][c] = 0;
                        const cellIdx = line.index * boardSize + c;
                        cells[cellIdx].classList.remove('filled');
                        cells[cellIdx].style.backgroundColor = '';
                    }
                } else {
                    for(let r=0; r<boardSize; r++) {
                        boardState[r][line.index] = 0;
                        const cellIdx = r * boardSize + line.index;
                        cells[cellIdx].classList.remove('filled');
                        cells[cellIdx].style.backgroundColor = '';
                    }
                }
            });

        } while(cleared); // Tiếp tục xóa cho đến khi không còn hàng đầy hay cột đầy
    }

    // Chế độ tàn cuộc dùng riêng: Tạo khối khó khăn
    function renderChallengingPieces() {
        // Làm trống giải pháp AI vòng trước
        if (typeof aiSolution !== 'undefined') {
            aiSolution = null;
        }

        // Làm trống ghi nhớ đặt của người dùng vòng này
        window.currentRoundPlacements = [];

        // Lưu trữ trạng thái bàn cờ hiện tại
        if (typeof boardState !== 'undefined' && boardState) {
            window.initialBoardState = boardState.map(row => [...row]);
            console.log('💾 Đã lưu trữ trạng thái bàn cờ khởi tạo (Chế độ tàn cuộc)');
        } else {
            window.initialBoardState = Array(8).fill(0).map(() => Array(8).fill(0));
        }

        // Sử dụng chiến lược tạo khối khó
        let pieces = null;
        if (typeof generateChallengingPieces === 'function') {
            pieces = generateChallengingPieces();
        }

        if (!pieces && typeof generateSimplePieces === 'function') {
            console.log('⚠️ generateChallengingPieces thất bại, sử dụng phương án bảo đảm');
            pieces = generateSimplePieces();
        }

        if (!pieces) {
            // Giải pháp cuối cùng: tạo ngẫu nhiên 3 khối
            pieces = [];
            for(let i=0; i<3; i++) {
                const shape = allShapes[Math.floor(Math.random() * allShapes.length)];
                pieces.push({
                    s: shape.shape,
                    color: shape.color
                });
            }
        }

        // Lưu trữ tổ hợp khối vòng này
        window.currentRoundPieces = pieces.map(p => ({
            shape: JSON.parse(JSON.stringify(p.s)),
            color: p.color
        }));
        console.log('💾 Đã lưu trữ các khối vòng này (Chế độ tàn cuộc):', window.currentRoundPieces);

        // Hiển thị các khối
        if (typeof piecesArea !== 'undefined') {
            piecesArea.innerHTML = '';
            pieces.forEach((shapeObj, i) => {
                const container = document.createElement('div');
                container.className = 'piece-container';
                container.dataset.shape = JSON.stringify(shapeObj.s);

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
                            container.appendChild(div);
                        }
                    });
                });

                // Đặt sự kiện kéo thả
                if (typeof setupPieceDragging === 'function') {
                    setupPieceDragging(container, shapeObj);
                }

                piecesArea.appendChild(container);
            });
        }
    }

    function renderNewPieces() {
        // Làm trống giải pháp AI từ vòng trước
        aiSolution = null;

        // ✅ Xóa bản ghi đặt của người dùng ở vòng này
        window.currentRoundPlacements = [];

        // ✅✅ Lưu trữ trạng thái bàn cờ hiện tại
        if (typeof boardState !== 'undefined' && boardState) {
            window.initialBoardState = boardState.map(row => [...row]);
            console.log('💾 Đã lưu trữ trạng thái bàn cờ khởi tạo');
        } else {
            console.warn('⚠️ Không tìm thấy boardState');
            window.initialBoardState = Array(8).fill(0).map(() => Array(8).fill(0));
        }

        const density = getBoardDensity();
        let pieces = null;

        console.log(`📊 Mật độ bàn cờ hiện tại: ${(density * 100).toFixed(1)}%`);

        // ===== Sử dụng chiến lược lựa chọn mới Hệ thống =====
        pieces = generateChallengingPieces();

        if (!pieces) {
            console.log('⚠️ Tất cả chiến lược thất bại, sử dụng phương án bảo đảm');
            pieces = generateSimplePieces();
        }

        // Lưu tổ hợp khối vòng này
        window.currentRoundPieces = pieces.map(p => ({
            shape: JSON.parse(JSON.stringify(p.s)),
            color: p.color
        }));
        console.log('💾 Đã lưu trữ các khối vòng:', window.currentRoundPieces);

        // ===== Hiển thị các khối (Đăng ký sự kiện con trỏ mới) =====
        piecesArea.innerHTML = '';
        pieces.forEach((shapeObj, i) => {
            const container = document.createElement('div');
            container.className = 'piece-container';
            // ❌ container.draggable = true;

            // Lưu dữ liệu hình dạng vào dataset
            container.dataset.shape = JSON.stringify(shapeObj.s);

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
                        container.appendChild(div);
                    }
                });
            });

            // Sử dụng hệ thống sự kiện con trỏ mới
            setupPieceDragging(container, shapeObj);

            piecesArea.appendChild(container);
        });
    }

    function retryCurrentRound() {
        // ✅ Tiếp tục ưỡng bước, cho đến khi khôi phục về trạng thái có 3 khối
        while (moveHistory.length > 0) {
            const lastMove = moveHistory[moveHistory.length - 1];

            // Kiểm tra bước này trước đó có 3 khối
            if (lastMove.piecesBefore && lastMove.piecesBefore.length === 3) {
                // Tìm thấy rồi! Thực hiện lần ưỡng bước cuối cùng
                undoMove();
                console.log('✅ Đã khôi phục về bắt đầu lượt này (3 khối)');
                break;
            } else {
                // Chưa tìm thấy, tiếp tục về phía trước
                undoMove();
            }
        }

        // Nếu moveHistory đã rỗng nhưng vẫn chưa tìm thấy trạng thái 3 khối
        if (moveHistory.length === 0) {
            console.warn('⚠️ Không thể tìm thấy trạng thái bắt đầu vòng này');
            // Tái tạo khối (ương dự để phòng)
            if (window.currentRoundPieces && window.currentRoundPieces.length > 0) {
                renderSavedPieces();
            } else {
                renderNewPieces();
            }
        }

        // Điểm số ghi lại (vì đặt lại lượt này)
        score = 0;
        document.getElementById('score').innerText = score;

        // ✅ Xóa sạch đếm combo
        streakCount = 0;
        lastMoveCleared = false;

        console.log('🔄 Thử lại lượt này hoàn thành');
    }

    // Hỗ trợ hàm: Hiển thị các khối đã lưu
    function renderSavedPieces() {
        piecesArea.innerHTML = '';
        window.currentRoundPieces.forEach((pieceData, index) => {
            const container = document.createElement('div');
            container.className = 'piece-container';
            container.dataset.index = index;

            const shapeObj = {
                s: JSON.parse(JSON.stringify(pieceData.shape)),
                color: pieceData.color
            };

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
                        container.appendChild(div);
                    }
                });
            });

            setupPieceDragging(container, shapeObj);
            piecesArea.appendChild(container);
        });
    }

    // Tạo nút hoàn tác
    function addUndoButton() {
        const scoreDiv = document.getElementById('score');
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
        display: flex;
        gap: 10px;
        margin-bottom: 15px;
    `;

        const undoButton = document.createElement('button');
        undoButton.textContent = 'Hoàn tác';
        undoButton.style.cssText = `
        padding: 12px 20px;
        background-color: #ff9800;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
    `;

        undoButton.addEventListener('click', undoMove);

        buttonContainer.appendChild(undoButton);
        scoreDiv.parentNode.insertBefore(buttonContainer, scoreDiv.nextSibling);

        return undoButton;
    }

        function addAIAnalysisButton() {
        // Trước tiên xác nhận các biến toàn cục cần thiết có tồn tại không
        if (typeof boardElement === 'undefined' || typeof boardState === 'undefined') {
            console.error('Thiếu biến cần thiết: boardElement hoặc boardState');
            return;
        }

        const style = document.createElement('style');
        style.textContent = `
    
        /* Viền gợi ý AI - màu đơn mặc định */
    .hint-step-1 {
        box-shadow: inset 0 0 0 4px #00FF00, inset 0 0 10px #00FF00 !important;
        z-index: 10;
    }

    .hint-step-2 {
        box-shadow: inset 0 0 0 4px #FF0000, inset 0 0 10px #FF0000 !important;
        z-index: 10;
    }

    .hint-step-3 {
        box-shadow: inset 0 0 0 4px #0000FF, inset 0 0 10px #0000FF !important;
        z-index: 10;
    }

    /* Chỉ hiển thị viền nhiều lớp khi ô đồng thời có nhiều class */
    .hint-step-1.hint-step-2 {
        box-shadow: inset 0 0 0 4px #00FF00, inset 0 0 0 8px #FF0000, inset 0 0 10px #FF0000 !important;
    }

    .hint-step-1.hint-step-3 {
        box-shadow: inset 0 0 0 4px #00FF00, inset 0 0 0 8px #0000FF, inset 0 0 10px #0000FF !important;
    }

    .hint-step-2.hint-step-3 {
        box-shadow: inset 0 0 0 4px #FF0000, inset 0 0 0 8px #0000FF, inset 0 0 10px #0000FF !important;
    }

    .hint-step-1.hint-step-2.hint-step-3 {
        box-shadow: inset 0 0 0 4px #00FF00, inset 0 0 0 8px #FF0000, inset 0 0 0 12px #0000FF, inset 0 0 10px #0000FF !important;
    }

        /* Bảng phân tích AI - bản thu nhỏ + có thể kéo thả */
    #ai-analysis-panel {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.5);
        z-index: 2000;
        max-width: 280px;
        max-height: 70vh;
        overflow-y: auto;
        font-family: 'Arial', sans-serif;
        animation: slideInRight 0.3s ease-out;
        cursor: grab;
        user-select: none;
    }

    #ai-analysis-panel:active {
        cursor: grabbing;
    }

    #ai-analysis-panel h2 {
        margin: 0 0 12px 0;
        font-size: 16px;
        text-align: left;
    }

    /* Bước phân tích */
    .analysis-step {
        display: flex;
        align-items: center;
        gap: 10px;
        background: rgba(255,255,255,0.15);
        padding: 10px;
        border-radius: 8px;
        margin-bottom: 10px;
    }

    .step-number {
        font-size: 20px;
        font-weight: bold;
        min-width: 30px;
        text-align: center;
        flex-shrink: 0;
    }

    .step-preview {
        display: grid;
        gap: 2px;
        flex-shrink: 0;
    }

    .step-preview-cell {
        width: 15px;
        height: 15px;
        border-radius: 2px;
        border: 1px solid rgba(255,255,255,0.3);
    }

    .step-info {
        flex: 1;
        line-height: 1.4;
        font-size: 12px;
    }

    /* Nút đóng */
    #close-analysis-btn {
        width: 100%;
        padding: 10px;
        background: rgba(255,255,255,0.25);
        border: 2px solid rgba(255,255,255,0.4);
        color: white;
        border-radius: 8px;
        font-size: 13px;
        font-weight: bold;
        cursor: pointer;
        margin-top: 10px;
        transition: all 0.2s;
    }

    #close-analysis-btn:hover {
        background: rgba(255,255,255,0.35);
        transform: scale(1.02);
    }

    /* Mũi tên gợi ý AI */
    .ai-arrow {
        position: absolute;
        top: -30px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 24px;
        font-weight: bold;
        color: #fff;
        text-shadow: 2px 2px 4px #000;
        pointer-events: none;
        animation: aiBounce 0.5s infinite alternate;
        z-index: 100;
    }

    @keyframes aiBounce {
        from { transform: translateX(-50%) translateY(0); }
        to { transform: translateX(-50%) translateY(-8px); }
    }

    /* Hiệu ứng trượt vào */
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(50px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

`;
        document.head.appendChild(style);
        // ========== Tạo nút ==========
        const btn = document.createElement('button');
        btn.innerText = "AI phân tích";
        btn.style.cssText = `
    padding: 12px 20px;
    background-color: #673ab7;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    font-weight: bold;
`;

        btn.onclick = () => {
            console.log('=== Bắt đầu phân tích AI ===');

            // 1. Xóa gợi ý cũ
            document.querySelectorAll('.cell').forEach(c => {
                c.classList.remove('hint-step-1', 'hint-step-2', 'hint-step-3');
                c.style.boxShadow = ''; // Xóa box-shadow
                const arrow = c.querySelector('.ai-arrow');
                if (arrow) arrow.remove();
            });

            // 2. Tìm vùng chứa khối
            let piecesArea = document.getElementById('pieces-area') ||
                document.querySelector('.pieces-area') ||
                document.querySelector('[class*="piece"]')?.parentElement;

            if (!piecesArea) {
                showNotification('Không tìm thấy khu vực khối!', 'error');
                return;
            }

            // 3. Thu thập các khối khả dụng
            const currentPieces = [];

            for (let child of piecesArea.children) {
                const isVisible = child.style.visibility !== 'hidden' &&
                    child.style.display !== 'none' &&
                    child.offsetParent !== null;

                if (!isVisible) continue;

                let shape = null;

                // Lấy từ dataset.shape
                if (child.dataset?.shape) {
                    try {
                        const parsed = JSON.parse(child.dataset.shape);
                        shape = parsed.s || parsed.shape || parsed;
                    } catch (e) {
                        console.warn('Phân tích JSON thất bại:', e);
                    }
                }

                // Suy ngược hình dạng từ giao diện
                if (!shape) {
                    const cells = child.querySelectorAll('.piece-cell, [class*="cell"]');
                    if (cells.length > 0) {
                        // Phân tích vị trí thực tế của ô để tái tạo hình dạng
                        const positions = Array.from(cells).map(cell => {
                            const rect = cell.getBoundingClientRect();
                            return {x: rect.left, y: rect.top, cell};
                        });

                        // Tìm x/y nhỏ nhất để chuẩn hóa
                        const minX = Math.min(...positions.map(p => p.x));
                        const minY = Math.min(...positions.map(p => p.y));
                        const cellSize = positions[0]?.cell.offsetWidth || 45;

                        // Chuyển về tọa độ lưới
                        const coords = positions.map(p => ({
                            r: Math.round((p.y - minY) / cellSize),
                            c: Math.round((p.x - minX) / cellSize)
                        }));

                        // Tạo ma trận hình dạng
                        const maxR = Math.max(...coords.map(p => p.r));
                        const maxC = Math.max(...coords.map(p => p.c));
                        shape = Array(maxR + 1).fill(0).map(() => Array(maxC + 1).fill(0));
                        coords.forEach(({r, c}) => shape[r][c] = 1);
                    }
                }

                if (shape && shape.length > 0) {
                    currentPieces.push({
                        id: child.id || 'piece-' + currentPieces.length,
                        shape: shape,
                        element: child
                    });
                    console.log('Đã tìm thấy khối:', shape);
                }
            }

            console.log('Tổng cộng tìm thấy', currentPieces.length, 'khối');

            if (currentPieces.length === 0) {
                showNotification('Hiện không có khối nào để phân tích!', 'warning');
                return;
            }

            // 4. Tìm kiếm lời giải (dùng hàm toàn cục _permutations và _solveDFS)
            console.log('Bắt đầu vét cạn, tổng', _permutations(currentPieces).length, 'hoán vị');
            let finalSteps = null;
            const allOrders = _permutations(currentPieces);

            for (let i = 0; i < allOrders.length; i++) {
                console.log(`Thử hoán vị ${i+1}/${allOrders.length}`);
                finalSteps = _solveDFS(boardState, allOrders[i]);
                if (finalSteps) {
                    console.log('✅ Đã tìm thấy lời giải!');
                    break;
                }
            }

            // 7. Hiển thị kết quả
            if (finalSteps && finalSteps.length > 0) {
                const stepNumbers = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];

                // Chỉ hiển thị 3 bước đầu
                const displaySteps = finalSteps.slice(0, 3);

                // Đánh dấu tất cả ô trước
                displaySteps.forEach((step, idx) => {
                    step.shape.forEach((row, ir) => {
                        row.forEach((val, ic) => {
                            if (val) {
                                const cellIndex = (step.r + ir) * 8 + (step.c + ic);
                                const targetCell = boardElement.children[cellIndex];
                                if (targetCell) {
                                    // Cộng dồn class để hiển thị nhiều lớp viền
                                    if (idx === 0) targetCell.classList.add('hint-step-1');
                                    if (idx === 1) targetCell.classList.add('hint-step-2');
                                    if (idx === 2) targetCell.classList.add('hint-step-3');


                                }
                            }
                        });
                    });
                });

                // Tạo bảng phân tích
                showAnalysisPanel(displaySteps, stepNumbers);

            } else {
                console.log('❌ Không có lời giải');
                const stepNumbers = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
                showAnalysisPanel(null, stepNumbers); // Truyền null để biểu thị vô giải
            }
        }; // ← kết thúc btn.onclick

        // ========== Chèn nút (đặt ngoài onclick) ==========
        const undoButton = document.querySelector('button');
        const buttonContainer = undoButton.parentElement;

        buttonContainer.appendChild(btn);
        console.log('✅ Đã thêm nút phân tích AI');
    }

    function addRestartButton() {
        const undoButton = document.querySelector('button');
        const buttonContainer = undoButton.parentElement;

        const restartButton = document.createElement('button');
        restartButton.textContent = 'Bắt đầu mới';
        restartButton.style.cssText = `
        padding: 12px 20px;
        background-color: #ff9800;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
        margin-left: 10px;
    `;

        restartButton.addEventListener('click', function() {
            showConfirmDialog('Bạn có chắc muốn bắt đầu lại trò chơi không? Tiến độ hiện tại sẽ bị mất!', () => {
                restartGame();
            });
        });

        buttonContainer.appendChild(restartButton);
    }

    function restartGame() {
        // 1. Đặt lại trạng thái bàn cờ
        boardState = Array(8).fill().map(() => Array(8).fill(0));

        // 2. Đặt lại hệ thống điểm
        if (typeof score !== 'undefined') {
            score = 0;
            const scoreElement = document.getElementById('score');
            if (scoreElement) {
                scoreElement.textContent = score;
            }
        }

        // 3. Đặt lại chuỗi xóa
        streakCount = 0;
        lastMoveCleared = false;

        // 4. Xóa lịch sử nước đi
        if (typeof moveHistory !== 'undefined') {
            moveHistory = [];
        }

        // 5. Xóa lời giải AI
        aiSolution = null;

        // 6. Xóa dữ liệu thao tác vòng hiện tại
        window.currentRoundPlacements = [];
        window.initialBoardState = null;
        window.currentRoundPieces = null;

        // 8. Xóa hiệu ứng trực quan AI
        const cells = boardElement.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.classList.remove('hint-step-1', 'hint-step-2', 'hint-step-3');
            // Xóa mũi tên AI
            const arrow = cell.querySelector('.ai-arrow');
            if (arrow) {
                arrow.remove();
            }
        });

        // 9. Đóng tất cả hộp thoại
        const dialogs = ['ai-analysis-panel'];
        dialogs.forEach(id => {
            const dialog = document.getElementById(id);
            if (dialog) {
                dialog.remove();
            }
        });

        // Xóa lớp phủ
        const overlays = document.querySelectorAll('[id*="overlay"]');
        overlays.forEach(overlay => overlay.remove());

        // 10. Làm trống DOM bàn cờ
        boardElement.innerHTML = '';

        // 11. Khởi tạo lại trò chơi (tạo tàn cuộc ngẫu nhiên + khối mới)
        init();

        console.log('🎮 Trò chơi đã bắt đầu lại (tàn cuộc mới)');
    }

    function addGameManualButton() {
        const undoButton = document.querySelector('button');
        const buttonContainer = undoButton.parentElement;

        const manualButton = document.createElement('button');
        manualButton.textContent = 'Hướng dẫn';
        manualButton.style.cssText = `
        padding: 12px 20px;
        background-color: #2196F3;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
        margin-left: 10px;
    `;

        manualButton.addEventListener('click', function() {
            showGameManual();
        });

        buttonContainer.appendChild(manualButton);
    }

    function initButtonSystem() {
        // 🆕 Đảm bảo khung nút tồn tại và ở vị trí đúng
        let buttonsContainer = document.getElementById('buttons-container');
        if (!buttonsContainer) {
            buttonsContainer = document.createElement('div');
            buttonsContainer.id = 'buttons-container';
            // Đảm bảo thêm ở cuối body
            document.body.appendChild(buttonsContainer);
        }

        // Khởi tạo cài đặt trò chơi trước (bắt buộc)
        if (typeof initGameSettings === 'function') {
            initGameSettings();
        }

        // Sau đó khởi tạo các nút khác
        addUndoButton();
        addAIAnalysisButton();
        addRestartButton();
        addGameManualButton();

        // 🆕 Trì hoãn thu thập tất cả nút vào container
        setTimeout(() => {
            const buttonsContainer = document.getElementById('buttons-container');
            if (buttonsContainer) {
                // Thu thập tất cả các nút không trong container
                const allButtons = Array.from(document.querySelectorAll('button'));
                allButtons.forEach(btn => {
                    // Loại trừ các nút nằm trong hộp thoại
                    if (!btn.closest('.dialog-box') &&
                        !btn.closest('#buttons-container') &&
                        btn.id !== 'close-history') {
                        buttonsContainer.appendChild(btn);
                        btn.classList.add('game-button');
                    }
                });
            }
        }, 200);

        // Cập nhật hiển thị điểm (đặt cuối để đảm bảo đã tải cài đặt)
        updateScoreDisplay();
    }

    // Thực thi khởi tạo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initButtonSystem);
    } else {
        initButtonSystem();
    }

    function updateScoreDisplay() {
        const scoreEl = document.getElementById('score');
        if (scoreEl && !scoreEl.innerText.trim()) scoreEl.innerText = '0';
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            init();
            initGameSettings();
        });
    } else {
        init();
        initGameSettings();
    }
