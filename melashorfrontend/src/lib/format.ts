export function formatRelativeTime(value: string): string {
    const time = new Date(value).getTime();

    const diffInMinues = Math.round((time - Date.now()) / 60000);


    const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

    if (Math.abs(diffInMinues) < 60) {
        return formatter.format(diffInMinues, 'minutes');
    }

    const diffInHours = Math.round(diffInMinues / 60);

    if (Math.abs(diffInHours) < 24) {
        return formatter.format(diffInHours, 'hours');
    }

    const diffInDays = Math.round(diffInHours / 24);


    return formatter.format(diffInDays, 'days');

}