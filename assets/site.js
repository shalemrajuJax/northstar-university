/*
 * Northstar University site script.
 * Progressive enhancement only: every page's content is in the HTML itself, so a web crawler
 * that does not run JavaScript still reads all of it. This file adds the mobile menu,
 * the program filter, the deadline countdown, the cost estimator and contact-form checks.
 */
(function () {
    'use strict';

    // Mobile navigation toggle.
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // Current year in the footer.
    var yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // Program filter (programs page): filters by level, format and keyword.
    var levelSelect = document.getElementById('filter-level');
    var formatSelect = document.getElementById('filter-format');
    var keywordInput = document.getElementById('filter-keyword');
    var resultCount = document.getElementById('program-count');
    function applyProgramFilter() {
        var programs = document.querySelectorAll('.program');
        var level = levelSelect ? levelSelect.value : '';
        var format = formatSelect ? formatSelect.value : '';
        var keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : '';
        var shown = 0;
        for (var i = 0; i < programs.length; i++) {
            var program = programs[i];
            var matchesLevel = !level || program.dataset.level === level;
            var matchesFormat = !format || program.dataset.format.indexOf(format) !== -1;
            var matchesKeyword = !keyword || program.textContent.toLowerCase().indexOf(keyword) !== -1;
            var isVisible = matchesLevel && matchesFormat && matchesKeyword;
            program.hidden = !isVisible;
            if (isVisible) {
                shown++;
            }
        }
        if (resultCount) {
            resultCount.textContent = shown + (shown === 1 ? ' program' : ' programs') + ' shown';
        }
    }
    [levelSelect, formatSelect, keywordInput].forEach(function (control) {
        if (control) {
            control.addEventListener('input', applyProgramFilter);
        }
    });

    // Deadline countdown (admissions page): days left until each date in a <time> element.
    var countdowns = document.querySelectorAll('[data-countdown]');
    var MS_PER_DAY = 86400000;
    for (var c = 0; c < countdowns.length; c++) {
        var target = new Date(countdowns[c].getAttribute('data-countdown') + 'T23:59:59');
        var daysLeft = Math.ceil((target - new Date()) / MS_PER_DAY);
        countdowns[c].textContent = daysLeft > 0 ? daysLeft + ' days left' : 'Passed';
    }

    // Cost estimator (tuition page): tuition comes from the published table in data attributes.
    var estimatorForm = document.getElementById('estimator');
    if (estimatorForm) {
        estimatorForm.addEventListener('submit', function (event) {
            event.preventDefault();
            var option = estimatorForm.program.options[estimatorForm.program.selectedIndex];
            var tuition = Number(option.dataset.tuition);
            var basis = option.dataset.basis;
            var years = basis === 'year' ? Number(option.dataset.years) : 1;
            var output = document.getElementById('estimate-output');
            var total = tuition * years;
            output.textContent = option.textContent + ': $' + total.toLocaleString('en-US') +
                ' published tuition' + (basis === 'year' ? ' over ' + years + ' years ($' +
                tuition.toLocaleString('en-US') + ' per academic year)' : ' for the whole program') +
                '. Books, housing, transport and other costs are extra.';
        });
    }

    // Contact form: client-side checks, then opens the visitor's email app (static site, no server).
    var contactForm = document.getElementById('contact-form');
    if (contactForm) {
        // Pre-fill topic and program from links such as contact.html?program=mba&topic=Housing.
        var params = new URLSearchParams(window.location.search);
        if (params.get('program')) {
            contactForm.program.value = params.get('program');
        }
        if (params.get('topic')) {
            contactForm.topic.value = params.get('topic');
        }
        contactForm.addEventListener('submit', function (event) {
            event.preventDefault();
            var isValid = true;
            ['name', 'email', 'topic', 'message'].forEach(function (fieldName) {
                var field = contactForm.elements[fieldName];
                var errorEl = document.getElementById(fieldName + '-error');
                var message = '';
                if (!field.value.trim()) {
                    message = 'This field is required.';
                } else if (fieldName === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
                    message = 'Enter a valid email address.';
                }
                errorEl.textContent = message;
                field.setAttribute('aria-invalid', message ? 'true' : 'false');
                if (message) {
                    isValid = false;
                }
            });
            var status = document.getElementById('form-status');
            if (!isValid) {
                status.textContent = 'Please fix the highlighted fields.';
                return;
            }
            var subject = encodeURIComponent('[' + contactForm.topic.value + '] Enquiry from ' + contactForm.name.value);
            var body = encodeURIComponent(contactForm.message.value + '\n\nFrom: ' + contactForm.name.value +
                ' <' + contactForm.email.value + '>\nProgram of interest: ' + (contactForm.program.value || 'Not specified'));
            status.textContent = 'Opening your email app to send this message to the admissions office.';
            window.location.href = 'mailto:' + contactForm.dataset.to + '?subject=' + subject + '&body=' + body;
        });
    }
}());
