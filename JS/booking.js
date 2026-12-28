{
    const form = document.getElementById('reservation');
    const status = document.getElementById('booking-status');
    const button = form.querySelector('button');
    const { date, time } = form.elements;
    for (const title of document.querySelectorAll('#t dt')) {
        form.elements.package.add(new Option(title.textContent));
    }

    function venueTime() {
        return new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Africa/Johannesburg', dateStyle: 'short', timeStyle: 'short'
        }).format(new Date());
    }

    date.min = venueTime().slice(0, 10);
    form.hidden = false;
    form.addEventListener('input', () => {
        status.textContent = '';
        time.setCustomValidity('');
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (date.value + ' ' + time.value <= venueTime()) {
            time.setCustomValidity('Choose a future date and time in South Africa.');
            time.reportValidity();
            return;
        }
        const data = new FormData(form);
        button.disabled = true;
        status.textContent = 'Sending request...';
        try {
            const response = await fetch(form.action, { method: 'POST', body: data });
            const result = await response.json();
            if (response.ok && result.sent === true) {
                form.reset();
                status.textContent = 'Request sent. Please wait for ACOS to confirm your table.';
            } else {
                status.textContent = result.error || 'Unable to send. Please contact ACOS by email.';
            }
        } catch {
            status.textContent = 'We could not verify delivery. Please contact ACOS by email.';
        } finally {
            button.disabled = false;
        }
    });
}
