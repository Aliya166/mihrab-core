"use strict";

/**
 * Мобильное меню
 */

const burger = document.querySelector("#burger");
const navigation = document.querySelector("#navigation");
const navigationLinks = document.querySelectorAll(".navigation__link");

function closeMobileMenu() {
    burger.classList.remove("is-active");
    navigation.classList.remove("is-open");
    document.body.classList.remove("menu-open");

    burger.setAttribute("aria-expanded", "false");
}

if (burger && navigation) {
    burger.addEventListener("click", () => {
        const menuIsOpen = navigation.classList.toggle("is-open");

        burger.classList.toggle("is-active", menuIsOpen);
        document.body.classList.toggle("menu-open", menuIsOpen);

        burger.setAttribute(
            "aria-expanded",
            menuIsOpen ? "true" : "false"
        );
    });

    navigationLinks.forEach((link) => {
        link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
    });
}

/**
 * Фиксированный header после прокрутки
 */

const header = document.querySelector("#header");

function updateHeader() {
    if (!header) {
        return;
    }

    if (window.scrollY > 80) {
        header.classList.add("is-fixed");
    } else {
        header.classList.remove("is-fixed");
    }
}

window.addEventListener("scroll", updateHeader);
updateHeader();

/**
 * Плавное появление элементов
 */

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    },
    {
        threshold: 0.12
    }
);

revealElements.forEach((element) => {
    revealObserver.observe(element);
});

/**
 * Автоматический текущий год в footer
 */

const currentYear = document.querySelector("#currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

/**
 * Автоматически подставляем товар
 * из ссылки вида:
 * reservation.html?product=Silver%20Serenity
 */

const productSelect = document.querySelector("#product");

if (productSelect) {
    const params = new URLSearchParams(window.location.search);
    const selectedProduct = params.get("product");

    if (selectedProduct) {
        const matchingOption = Array.from(
            productSelect.options
        ).find((option) => option.value === selectedProduct);

        if (matchingOption) {
            productSelect.value = selectedProduct;
        }
    }
}

/**
 * ============================================
 * СЛАЙДЕРЫ КОЛЛЕКЦИЙ
 * ============================================
 */

const collectionSliders = document.querySelectorAll(
    "[data-collection-slider]"
);

collectionSliders.forEach((slider) => {

    const slides = slider.querySelectorAll("[data-slide]");
    const dots = slider.querySelectorAll("[data-dot]");

    const previousButton = slider.querySelector("[data-prev]");
    const nextButton = slider.querySelector("[data-next]");

    const currentCounter = slider.querySelector("[data-current]");
    const totalCounter = slider.querySelector("[data-total]");

    let currentIndex = 0;


    /**
     * Показывает определённый слайд
     */
    function showSlide(index) {

        if (!slides.length) {
            return;
        }

        if (index < 0) {
            index = slides.length - 1;
        }

        if (index >= slides.length) {
            index = 0;
        }

        currentIndex = index;


        slides.forEach((slide, slideIndex) => {

            slide.classList.toggle(
                "is-active",
                slideIndex === currentIndex
            );

        });


        dots.forEach((dot, dotIndex) => {

            dot.classList.toggle(
                "is-active",
                dotIndex === currentIndex
            );

        });


        if (currentCounter) {

            currentCounter.textContent = String(
                currentIndex + 1
            ).padStart(2, "0");

        }

    }


    /**
     * Общее количество фотографий
     */
    if (totalCounter) {

        totalCounter.textContent = String(
            slides.length
        ).padStart(2, "0");

    }


    /**
     * Стрелка назад
     */
    previousButton?.addEventListener("click", () => {

        showSlide(currentIndex - 1);

    });


    /**
     * Стрелка вперёд
     */
    nextButton?.addEventListener("click", () => {

        showSlide(currentIndex + 1);

    });


    /**
     * Точки
     */
    dots.forEach((dot) => {

        dot.addEventListener("click", () => {

            const index = Number(dot.dataset.dot);

            showSlide(index);

        });

    });


    /**
     * Свайп на телефоне
     */

    const gallery = slider.querySelector(
        ".collection__image-wrapper"
    );

    let touchStartX = 0;
    let touchEndX = 0;


    gallery?.addEventListener(
        "touchstart",
        (event) => {

            touchStartX =
                event.changedTouches[0].screenX;

        },
        {
            passive: true
        }
    );


    gallery?.addEventListener(
        "touchend",
        (event) => {

            touchEndX =
                event.changedTouches[0].screenX;

            const difference =
                touchStartX - touchEndX;


            if (Math.abs(difference) < 45) {
                return;
            }


            if (difference > 0) {

                // свайп влево
                showSlide(currentIndex + 1);

            } else {

                // свайп вправо
                showSlide(currentIndex - 1);

            }

        },
        {
            passive: true
        }
    );


    showSlide(0);

});

/**
 * ============================================
 * ОТПРАВКА ЗАКАЗА ЧЕРЕЗ FORMSPREE
 * ============================================
 */

const reservationForm = document.querySelector("#reservationForm");
const reservationSubmit = document.querySelector("#reservationSubmit");
const reservationSuccess = document.querySelector("#reservationSuccess");

if (reservationForm) {
    reservationForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitText = reservationSubmit?.querySelector("span");
        const originalText = submitText?.textContent;

        try {
            if (reservationSubmit) {
                reservationSubmit.disabled = true;
            }

            if (submitText) {
                submitText.textContent = "Отправляем...";
            }

            const formData = new FormData(reservationForm);

            const response = await fetch(reservationForm.action, {
                method: "POST",
                body: formData,
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Ошибка отправки формы");
            }

            /*
             * После успешной отправки
             * скрываем содержимое формы
             */
            Array.from(reservationForm.children).forEach((element) => {
                if (element !== reservationSuccess) {
                    element.style.display = "none";
                }
            });

            /*
             * Показываем красивое подтверждение
             */
            if (reservationSuccess) {
                reservationSuccess.hidden = false;

                reservationSuccess.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

            reservationForm.reset();

        } catch (error) {
            console.error("Ошибка Formspree:", error);

            alert(
                "Не удалось отправить заявку. " +
                "Пожалуйста, попробуйте ещё раз или свяжитесь с нами через WhatsApp."
            );

            if (reservationSubmit) {
                reservationSubmit.disabled = false;
            }

            if (submitText) {
                submitText.textContent = originalText || "Отправить заявку";
            }
        }
    });
}