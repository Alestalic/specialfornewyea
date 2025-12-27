document.addEventListener('DOMContentLoaded', () => {
    // === КОНФИГУРАЦИЯ ===
    const START_DATE = new Date('2024-08-17T00:00:00');
    const MESSAGES_COUNT = 219870;
    
    // === ГЕНЕРАЦИЯ СНЕГА ===
    const snowContainer = document.getElementById('snow-container');
    
    function createSnowflake() {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');
        
        // 5% шанс на сердечко
        if (Math.random() < 0.05) {
            snowflake.innerHTML = '❤';
            snowflake.classList.add('heart-flake');
        } else {
            snowflake.innerHTML = '❄';
        }
        
        snowflake.style.left = Math.random() * 100 + 'vw';
        snowflake.style.animationDuration = Math.random() * 3 + 2 + 's'; // от 2 до 5 сек
        snowflake.style.opacity = Math.random();
        snowflake.style.fontSize = Math.random() * 10 + 15 + 'px';
        
        snowContainer.appendChild(snowflake);
        
        // Удаляем снежинку после анимации
        setTimeout(() => {
            snowflake.remove();
        }, 5000);
    }
    
    setInterval(createSnowflake, 100); // Создаем снежинку каждые 100мс

    // === ЛОГИКА ПЕРЕХОДОВ И КНОПОК ===
    const screens = {
        intro: document.getElementById('screen-intro'),
        stat1: document.getElementById('screen-stat1'),
        stat2: document.getElementById('screen-stat2'),
        stat3: document.getElementById('screen-stat3'),
        wishes: document.getElementById('screen-wishes'),
        finale: document.getElementById('screen-finale')
    };

    // Функция переключения экранов
    function switchScreen(current, next) {
        current.classList.remove('active');
        current.classList.add('hidden');
        
        // Небольшая задержка для плавности
        setTimeout(() => {
            current.style.display = 'none'; // Убираем из потока
            next.style.display = 'flex'; // Возвращаем в поток
            
            // Заставляем браузер перерисовать, чтобы сработал transition
            requestAnimationFrame(() => {
                next.classList.remove('hidden');
                next.classList.add('active');
            });
        }, 800);
    }

    // 1. Открытие подарка
    const btnOpen = document.getElementById('btn-open');
    const gift = document.querySelector('.gift');
    
    btnOpen.addEventListener('click', () => {
        // Анимация тряски
        gift.style.animation = 'shake 0.5s ease-in-out';
        
        setTimeout(() => {
            gift.classList.add('open');
            spawnConfetti();
            
            setTimeout(() => {
                // Инициализация подсчета перед показом
                initStat1();
                switchScreen(screens.intro, screens.stat1);
            }, 1500);
        }, 500);
    });

    // 2. Статистика 1 -> Статистика 2
    document.getElementById('next-stat1').addEventListener('click', () => {
        initStat2();
        switchScreen(screens.stat1, screens.stat2);
    });

    // 3. Статистика 2 -> Статистика 3
    document.getElementById('next-stat2').addEventListener('click', () => {
        switchScreen(screens.stat2, screens.stat3);
    });

    // 4. Статистика 3 -> Пожелания
    document.getElementById('next-stat3').addEventListener('click', () => {
        switchScreen(screens.stat3, screens.wishes);
    });

    // 5. Пожелания -> Финал
    document.getElementById('next-wishes').addEventListener('click', () => {
        switchScreen(screens.wishes, screens.finale);
        startFireworks();
    });

    // === ФУНКЦИОНАЛ СТАТИСТИКИ ===

    // Функция анимации чисел
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function initStat1() {
        const now = new Date();
        const diffTime = Math.abs(now - START_DATE);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        // Запуск анимации счетчика дней
        animateValue(document.getElementById('days-counter'), 1, diffDays, 2000);
        
        // Расчет под-статистики
        document.getElementById('hours-val').innerText = (diffDays * 24).toLocaleString();
        document.getElementById('minutes-val').innerText = (diffDays * 24 * 60).toLocaleString();
        document.getElementById('m-val').innerText = (diffDays * 3).toLocaleString();
    }

    function initStat2() {
        const resultMinutes = Math.floor(MESSAGES_COUNT * 0.11);
        document.getElementById('msg-time-calc').innerText = resultMinutes.toLocaleString();
    }

    function spawnConfetti() {
        for(let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.style.left = '50%';
            confetti.style.top = '50%';
            confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
            
            // Случайный разлет
            const x = (Math.random() - 0.5) * window.innerWidth;
            const y = (Math.random() - 1) * window.innerHeight;
            
            confetti.style.setProperty('--x', x + 'px');
            confetti.style.setProperty('--y', y + 'px');
            
            // Переписываем анимацию для разлета в JS для простоты координат
            confetti.animate([
                { transform: 'translate(0,0)', opacity: 1 },
                { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
            ], {
                duration: 1500,
                easing: 'ease-out',
                fill: 'forwards'
            });

            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 1500);
        }
    }

    // === САЛЮТ (Простая реализация на Canvas) ===
    function startFireworks() {
        const canvas = document.getElementById('fireworks');
        if (!canvas) {
            console.error('Canvas element not found!');
            return;
        }
        
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particles = [];

        function Particle(x, y, color) {
            this.x = x;
            this.y = y;
            this.color = color;
            this.velocity = {
                x: (Math.random() - 0.5) * 8,
                y: (Math.random() - 0.5) * 8
            };
            this.alpha = 1;
            this.friction = 0.95;
            this.radius = 3;
        }

        Particle.prototype.draw = function() {
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        };

        Particle.prototype.update = function() {
            this.velocity.x *= this.friction;
            this.velocity.y *= this.friction;
            this.x += this.velocity.x;
            this.y += this.velocity.y;
            this.alpha -= 0.01;
            this.radius *= 0.99; // Постепенно уменьшаем размер
        };

        Particle.prototype.isAlive = function() {
            return this.alpha > 0 && this.radius > 0.1;
        };

        function createFirework(x, y) {
            const colors = ['#ff0055', '#00BFFF', '#FFD700', '#00FF7F', '#FF1493', '#00CED1', '#FF4500'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            for (let i = 0; i < 30; i++) {
                particles.push(new Particle(x, y, color));
            }
        }

        // Автоматический запуск салютов
        const fireworkInterval = setInterval(() => {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height / 2; // Только в верхней половине
            createFirework(x, y);
        }, 800);

        // Анимационный цикл
        function animate() {
            requestAnimationFrame(animate);
            
            // Создаем эффект следа
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Обновляем и рисуем частицы
            for (let i = particles.length - 1; i >= 0; i--) {
                const particle = particles[i];
                
                if (particle.isAlive()) {
                    particle.update();
                    particle.draw();
                } else {
                    particles.splice(i, 1);
                }
            }
        }
        
        animate();
        
        // Ресайз
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        // Очистка интервала при уходе со страницы
        window.addEventListener('beforeunload', () => {
            clearInterval(fireworkInterval);
        });
    }

    // Инициализация при загрузке
    console.log('Christmas animation loaded successfully!');
});