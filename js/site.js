
document.addEventListener('DOMContentLoaded', function () {
    for (let i = 0; i < document.forms.length; i++) {
        document.forms[i].addEventListener('submit', onFormSubmit);
    }
});

// Обработчик отправки формы
function onFormSubmit(event) {
    // Отменяем стандартное поведение браузера:
    // форма не отправляется, страница не перезагружается
    event.preventDefault();

    const form = event.target;

    // Получаем данные формы через FormData
    const formData = new FormData(form);
    const data = {};

    formData.forEach(function (value, fieldName) {
        data[fieldName] = String(value).trim();
    });

    // Выводим данные формы в консоль разработчика
    console.log('Форма «' + form.getAttribute('name') + '», данные:', data);

    // Проверяем корректность введённых данных
    const errors = validateForm(data);

    if (errors.length > 0) {
        // Если данные введены неверно — показываем SweetAlert с ошибкой
        Swal.fire({
            icon: 'error',
            title: 'Ошибка',
            html: errors.join('<br>'),
            confirmButtonText: 'OK'
        });
        return;
    }

    // Имитация отправки данных на сервер (бэкенда нет).
    // Показываем сообщение об успешной отправке.
    Swal.fire({
        icon: 'success',
        title: 'Готово',
        confirmButtonText: 'OK'
    }).then(function () {
        // После закрытия сообщения переходим на следующую страницу —
        // туда же, куда раньше вела кнопка-ссылка
        const nextPage = form.getAttribute('data-next');
        if (nextPage) {
            window.location.href = nextPage;
        }
    });
}

// Подписи полей (для текста ошибок)
const FIELD_LABELS = {
    name: 'Имя',
    surname: 'Фамилия',
    patronymic: 'Отчество',
    phone: 'Номер телефона',
    date: 'Дата',
    time: 'Время',
    guests: 'Кол-во человек'
};

// Проверка данных формы. Возвращает список ошибок (пустой — всё верно)
function validateForm(data) {
    const errors = [];

    for (const field in data) {
        const value = data[field];
        const label = FIELD_LABELS[field] || field;

        // Пустое поле
        if (value === '') {
            errors.push('Поле «' + label + '» не заполнено');
            continue;
        }

        if (field === 'name' || field === 'surname' || field === 'patronymic') {
            // Имя, фамилия, отчество: только буквы (и дефис), не короче 2 символов
            if (value.length < 2 || !/^[А-Яа-яЁёA-Za-z]+(-[А-Яа-яЁёA-Za-z]+)?$/.test(value)) {
                errors.push('Поле «' + label + '» должно состоять только из букв (не короче 2 символов)');
            }
        } else if (field === 'phone') {
            // Телефон: 10 цифр или 11 цифр (начинается с 7 или 8)
            const digits = value.replace(/\D/g, '');
            const isCorrect = digits.length === 10 ||
                (digits.length === 11 && (digits[0] === '7' || digits[0] === '8'));

            if (!isCorrect) {
                errors.push('Поле «' + label + '» заполнено неверно: введите номер из 10–11 цифр');
            }
        } else if (field === 'date') {
            // Дата в формате ДД.ММ.ГГГГ и такая дата должна существовать
            if (!isValidDate(value)) {
                errors.push('Поле «' + label + '» заполнено неверно: введите дату в формате ДД.ММ.ГГГГ');
            }
        } else if (field === 'time') {
            // Время в формате ЧЧ:ММ
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
                errors.push('Поле «' + label + '» заполнено неверно: введите время в формате ЧЧ:ММ');
            }
        } else if (field === 'guests') {
            // Количество человек: целое положительное число
            if (!/^\d+$/.test(value) || parseInt(value, 10) <= 0) {
                errors.push('Поле «' + label + '» должно быть положительным числом');
            }
        }
    }

    return errors;
}

// Проверяет, что дата в формате ДД.ММ.ГГГГ действительно существует
// (например, 31.02.2026 — неверная дата)
function isValidDate(value) {
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);

    if (!match) {
        return false;
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}
