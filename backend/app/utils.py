from datetime import datetime, timedelta

def start_of_week(dt: datetime) -> datetime:
    return dt - timedelta(days=dt.weekday(), hours=dt.hour, minutes=dt.minute, seconds=dt.second, microseconds=dt.microsecond) 