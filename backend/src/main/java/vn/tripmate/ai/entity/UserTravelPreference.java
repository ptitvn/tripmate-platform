package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_travel_preferences")
public class UserTravelPreference {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "use_in_planner", nullable = false)
    private boolean useInPlanner = true;

    @Column(name = "travel_style", length = 80)
    private String travelStyle;

    @Column(name = "personality_style", length = 60)
    private String personalityStyle;

    @Column(name = "interests_json", columnDefinition = "TEXT")
    private String interestsJson;

    @Column(length = 40)
    private String pace;

    @Column(name = "crowd_preference", length = 60)
    private String crowdPreference;

    @Column(name = "transport_modes_json", columnDefinition = "TEXT")
    private String transportModesJson;

    @Column(name = "accommodation_types_json", columnDefinition = "TEXT")
    private String accommodationTypesJson;

    @Column(name = "favorite_foods", length = 250)
    private String favoriteFoods;

    @Column(nullable = false)
    private boolean vegetarian = false;

    @Column(name = "dietary_restrictions", length = 250)
    private String dietaryRestrictions;

    @Column(name = "mobility_needs", length = 250)
    private String mobilityNeeds;

    @Column(name = "usual_budget_vnd", nullable = false)
    private long usualBudgetVnd = 0L;

    @Column(name = "favorite_activities", length = 300)
    private String favoriteActivities;

    @Column(name = "avoid_activities", length = 300)
    private String avoidActivities;

    @Column(name = "favorite_destinations", length = 250)
    private String favoriteDestinations;

    @Column(name = "extra_notes", length = 400)
    private String extraNotes;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserTravelPreference() {}

    public UserTravelPreference(Long userId) {
        this.userId = userId;
        this.updatedAt = Instant.now();
    }

    public void applyUpdate(
        boolean useInPlanner,
        String travelStyle,
        String personalityStyle,
        String interestsJson,
        String pace,
        String crowdPreference,
        String transportModesJson,
        String accommodationTypesJson,
        String favoriteFoods,
        boolean vegetarian,
        String dietaryRestrictions,
        String mobilityNeeds,
        long usualBudgetVnd,
        String favoriteActivities,
        String avoidActivities,
        String favoriteDestinations,
        String extraNotes
    ) {
        this.useInPlanner = useInPlanner;
        this.travelStyle = travelStyle;
        this.personalityStyle = personalityStyle;
        this.interestsJson = interestsJson;
        this.pace = pace;
        this.crowdPreference = crowdPreference;
        this.transportModesJson = transportModesJson;
        this.accommodationTypesJson = accommodationTypesJson;
        this.favoriteFoods = favoriteFoods;
        this.vegetarian = vegetarian;
        this.dietaryRestrictions = dietaryRestrictions;
        this.mobilityNeeds = mobilityNeeds;
        this.usualBudgetVnd = Math.max(0L, usualBudgetVnd);
        this.favoriteActivities = favoriteActivities;
        this.avoidActivities = avoidActivities;
        this.favoriteDestinations = favoriteDestinations;
        this.extraNotes = extraNotes;
        this.updatedAt = Instant.now();
    }

    public Long getUserId() { return userId; }
    public boolean isUseInPlanner() { return useInPlanner; }
    public String getTravelStyle() { return travelStyle; }
    public String getPersonalityStyle() { return personalityStyle; }
    public String getInterestsJson() { return interestsJson; }
    public String getPace() { return pace; }
    public String getCrowdPreference() { return crowdPreference; }
    public String getTransportModesJson() { return transportModesJson; }
    public String getAccommodationTypesJson() { return accommodationTypesJson; }
    public String getFavoriteFoods() { return favoriteFoods; }
    public boolean isVegetarian() { return vegetarian; }
    public String getDietaryRestrictions() { return dietaryRestrictions; }
    public String getMobilityNeeds() { return mobilityNeeds; }
    public long getUsualBudgetVnd() { return usualBudgetVnd; }
    public String getFavoriteActivities() { return favoriteActivities; }
    public String getAvoidActivities() { return avoidActivities; }
    public String getFavoriteDestinations() { return favoriteDestinations; }
    public String getExtraNotes() { return extraNotes; }
    public Instant getUpdatedAt() { return updatedAt; }
}
