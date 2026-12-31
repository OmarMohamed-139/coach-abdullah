-- Every day at 08:00 UTC (10 or 11 in the morning in Cairo).
select cron.schedule('renewal-reminders', '0 8 * * *', 'select private.renewals()');
