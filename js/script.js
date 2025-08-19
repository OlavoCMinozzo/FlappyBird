        const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");
        const startBtn = document.getElementById("startBtn");
        const countdownEl = document.getElementById("countdown");

        let birdY, birdX, gravity, velocity, jump, pipes, score, gameOver;
        let jogoRodando = false;
        let animacaoId = null;

        // Sistema de parallax com múltiplas camadas
        const backgroundLayers = {
            sky: { x: 0, speed: 0.1, color: '#87CEEB' },
            clouds: { x: 0, speed: 0.3, color: '#FFFFFF' },
            mountains: { x: 0, speed: 0.5, color: '#8B7355' },
            trees: { x: 0, speed: 1.0, color: '#228B22' },
            ground: { x: 0, speed: 2.0, color: '#8B4513' }
        };

        // Imagem do pássaro (emoji como fallback)
        const birdImg = new Image();
        birdImg.src = "data:image/svg+xml;base64," + btoa(`
            <svg width="30" height="30" xmlns="http://www.w3.org/2000/svg">
                <circle cx="15" cy="15" r="12" fill="#FFD700"/>
                <circle cx="12" cy="12" r="2" fill="#000"/>
                <polygon points="25,15 35,10 35,20" fill="#FFA500"/>
                <polygon points="8,18 2,25 15,22" fill="#FF6347"/>
            </svg>
        `);

        function resetarVariaveis() {
            birdY = 200;
            birdX = 50;
            gravity = 0.18; // Aumentado de 0.15 para 0.18 - mais difícil de controlar
            velocity = 0;
            jump = -4.8; // Ajustado de -4.5 para -4.8 para compensar a gravidade maior
            pipes = [];
            score = 0;
            gameOver = false;
            
            // Reset parallax positions
            Object.keys(backgroundLayers).forEach(layer => {
                backgroundLayers[layer].x = 0;
            });
        }

        function criarCano() {
            const altura = Math.floor(Math.random() * 280) + 80;
            pipes.push({
                x: canvas.width,
                height: altura,
                width: 60,
                gap: 140, // Reduzido de 180 para 140 - mais difícil!
                passed: false
            });
        }

        function colisao(cano) {
            const birdLeft = birdX;
            const birdRight = birdX + 30;
            const birdTop = birdY;
            const birdBottom = birdY + 30;
            
            const pipeLeft = cano.x;
            const pipeRight = cano.x + cano.width;
            
            // Verifica colisão com canos
            const hitPipe = (
                birdRight > pipeLeft && 
                birdLeft < pipeRight &&
                (birdTop < cano.height || birdBottom > cano.height + cano.gap)
            );
            
            // Verifica limites da tela
            const outOfBounds = birdBottom >= canvas.height - 20 || birdTop <= 0;
            
            return hitPipe || outOfBounds;
        }

        function desenharParallax() {
            // Céu com gradiente
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#98D8E8');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Nuvens (camada mais distante)
            const clouds = backgroundLayers.clouds;
            clouds.x -= clouds.speed;
            if (clouds.x <= -200) clouds.x = 0;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            for (let i = 0; i < 4; i++) {
                const x = clouds.x + (i * 150);
                const y = 50 + (i % 2) * 30;
                
                // Desenhar nuvem simples
                ctx.beginPath();
                ctx.arc(x + 25, y, 15, 0, Math.PI * 2);
                ctx.arc(x + 45, y, 20, 0, Math.PI * 2);
                ctx.arc(x + 65, y, 15, 0, Math.PI * 2);
                ctx.arc(x + 40, y - 15, 18, 0, Math.PI * 2);
                ctx.fill();
                
                // Segunda nuvem para continuidade
                ctx.beginPath();
                ctx.arc(x + canvas.width + 25, y, 15, 0, Math.PI * 2);
                ctx.arc(x + canvas.width + 45, y, 20, 0, Math.PI * 2);
                ctx.arc(x + canvas.width + 65, y, 15, 0, Math.PI * 2);
                ctx.arc(x + canvas.width + 40, y - 15, 18, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Montanhas (camada intermediária)
            const mountains = backgroundLayers.mountains;
            mountains.x -= mountains.speed;
            if (mountains.x <= -canvas.width) mountains.x = 0;
            
            ctx.fillStyle = '#8B7355';
            for (let i = 0; i < 6; i++) {
                const x = mountains.x + (i * 80);
                const height = 100 + (i % 3) * 50;
                
                ctx.beginPath();
                ctx.moveTo(x, canvas.height - 100);
                ctx.lineTo(x + 40, canvas.height - 100 - height);
                ctx.lineTo(x + 80, canvas.height - 100);
                ctx.fill();
                
                // Segunda montanha para continuidade
                ctx.beginPath();
                ctx.moveTo(x + canvas.width, canvas.height - 100);
                ctx.lineTo(x + canvas.width + 40, canvas.height - 100 - height);
                ctx.lineTo(x + canvas.width + 80, canvas.height - 100);
                ctx.fill();
            }
            
            // Árvores (camada próxima)
            const trees = backgroundLayers.trees;
            trees.x -= trees.speed;
            if (trees.x <= -60) trees.x = 0;
            
            ctx.fillStyle = '#228B22';
            for (let i = 0; i < 8; i++) {
                const x = trees.x + (i * 60);
                const y = canvas.height - 80;
                
                // Tronco
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x + 25, y, 10, 40);
                
                // Copa
                ctx.fillStyle = '#228B22';
                ctx.beginPath();
                ctx.arc(x + 30, y - 10, 20, 0, Math.PI * 2);
                ctx.fill();
                
                // Segunda árvore para continuidade
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x + canvas.width + 25, y, 10, 40);
                ctx.fillStyle = '#228B22';
                ctx.beginPath();
                ctx.arc(x + canvas.width + 30, y - 10, 20, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Chão (camada mais próxima)
            const ground = backgroundLayers.ground;
            ground.x -= ground.speed;
            if (ground.x <= -40) ground.x = 0;
            
            // Grama
            ctx.fillStyle = '#32CD32';
            ctx.fillRect(0, canvas.height - 40, canvas.width, 40);
            
            // Detalhes da grama
            ctx.fillStyle = '#228B22';
            for (let i = 0; i < canvas.width / 10; i++) {
                const x = ground.x + (i * 10);
                ctx.fillRect(x, canvas.height - 40, 2, Math.random() * 15 + 10);
                ctx.fillRect(x + canvas.width, canvas.height - 40, 2, Math.random() * 15 + 10);
            }
        }

        function desenhar() {
            if (gameOver) {
                cancelAnimationFrame(animacaoId);
                
                // Overlay de game over
                ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                ctx.fillStyle = "white";
                ctx.font = "bold 36px Arial";
                ctx.textAlign = "center";
                ctx.fillText("Game Over!", canvas.width/2, canvas.height/2 - 50);
                
                ctx.font = "24px Arial";
                ctx.fillText(`Pontuação: ${score}`, canvas.width/2, canvas.height/2);
                
                ctx.font = "18px Arial";
                ctx.fillText("Clique em 'Iniciar Jogo' para tentar novamente", canvas.width/2, canvas.height/2 + 40);
                
                startBtn.style.display = "inline-block";
                jogoRodando = false;
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Desenhar fundo com parallax
            desenharParallax();

            // Física do pássaro
            velocity += gravity;
            birdY += velocity;

            // Desenhar pássaro
            ctx.save();
            ctx.translate(birdX + 15, birdY + 15);
            ctx.rotate(velocity * 0.1); // Rotação baseada na velocidade
            ctx.drawImage(birdImg, -15, -15, 30, 30);
            ctx.restore();

            // Fallback se a imagem não carregar
            if (!birdImg.complete) {
                ctx.fillStyle = "#FFD700";
                ctx.fillRect(birdX, birdY, 30, 30);
            }

            // Canos
            pipes.forEach((pipe, i) => {
                pipe.x -= 3.2; // Aumentado de 3 para 3.2 - canos mais rápidos!

                // Cano superior
                ctx.fillStyle = "#4CAF50";
                ctx.fillRect(pipe.x, 0, pipe.width, pipe.height);
                ctx.strokeStyle = "#2E7D32";
                ctx.lineWidth = 3;
                ctx.strokeRect(pipe.x, 0, pipe.width, pipe.height);

                // Cano inferior
                ctx.fillStyle = "#4CAF50";
                ctx.fillRect(pipe.x, pipe.height + pipe.gap, pipe.width, canvas.height);
                ctx.strokeStyle = "#2E7D32";
                ctx.strokeRect(pipe.x, pipe.height + pipe.gap, pipe.width, canvas.height);

                // Verificar colisão
                if (colisao(pipe)) {
                    gameOver = true;
                }

                // Pontuar quando passar pelo cano
                if (!pipe.passed && pipe.x + pipe.width < birdX) {
                    score++;
                    pipe.passed = true;
                }
            });

            // Remover canos que saíram da tela
            pipes = pipes.filter(pipe => pipe.x + pipe.width > 0);

            // Pontuação
            ctx.fillStyle = "white";
            ctx.font = "bold 24px Arial";
            ctx.strokeStyle = "black";
            ctx.lineWidth = 3;
            ctx.textAlign = "left";
            ctx.strokeText("Pontuação: " + score, 15, 35);
            ctx.fillText("Pontuação: " + score, 15, 35);

            animacaoId = requestAnimationFrame(desenhar);
        }

        // Controles
        document.addEventListener("keydown", (e) => {
            if ((e.code === "Space" || e.key === " ") && jogoRodando && !gameOver) {
                e.preventDefault();
                velocity = jump;
            }
        });

        // Controle por clique/toque
        canvas.addEventListener("click", () => {
            if (jogoRodando && !gameOver) {
                velocity = jump;
            }
        });

        startBtn.addEventListener("click", () => {
            startBtn.style.display = "none";
            countdownEl.textContent = "3";
            let contagem = 3;

            const intervalo = setInterval(() => {
                contagem--;
                if (contagem > 0) {
                    countdownEl.textContent = contagem;
                } else {
                    clearInterval(intervalo);
                    countdownEl.textContent = "";
                    iniciarJogo();
                }
            }, 1000);
        });

        function iniciarJogo() {
            resetarVariaveis();
            jogoRodando = true;
            
            // Criar primeiro cano
            setTimeout(() => criarCano(), 1500);
            
            // Intervalo para criar novos canos
            const criarCanosInterval = setInterval(() => {
                if (!gameOver && jogoRodando) {
                    criarCano();
                } else {
                    clearInterval(criarCanosInterval);
                }
            }, 2200); // Reduzido de 2500 para 2200 - canos mais frequentes!
            
            desenhar();
        }

        // Inicializar o jogo
        window.addEventListener('load', () => {
            startBtn.style.display = "inline-block";
        });