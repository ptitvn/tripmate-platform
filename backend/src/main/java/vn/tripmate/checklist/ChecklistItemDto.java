package vn.tripmate.checklist;

public record ChecklistItemDto(Long id, String title, boolean done) {
    public static ChecklistItemDto from(ChecklistItem c) {
        return new ChecklistItemDto(c.getId(), c.getTitle(), c.isDone());
    }
}
