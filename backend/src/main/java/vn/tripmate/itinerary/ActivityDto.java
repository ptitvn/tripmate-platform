package vn.tripmate.itinerary;

import java.time.LocalDate;

public record ActivityDto(Long id, LocalDate date, String time, String title, String place, String note) {
    public static ActivityDto from(TripActivity a) {
        return new ActivityDto(a.getId(), a.getActivityDate(), a.getStartTime(), a.getTitle(), a.getPlace(), a.getNote());
    }
}
