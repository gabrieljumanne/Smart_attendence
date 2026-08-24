package com.attendance.model;

/**
 * POLYMORPHISM: Enum with behavior — each status knows its own
 * display label and whether it counts as present.
 */
public enum AttendanceStatus {

    PRESENT("Present", true, "green") {
        @Override
        public String getSummary(String studentName) {
            return studentName + " was present for this session.";
        }
    },
    ABSENT("Absent", false, "red") {
        @Override
        public String getSummary(String studentName) {
            return studentName + " was absent for this session.";
        }
    },
    LATE("Late", true, "yellow") {
        @Override
        public String getSummary(String studentName) {
            return studentName + " arrived late to this session.";
        }
    },
    EXCUSED("Excused", false, "blue") {
        @Override
        public String getSummary(String studentName) {
            return studentName + " has an excused absence for this session.";
        }
    };

    private final String displayName;
    private final boolean countsAsPresent;
    private final String colorCode;

    AttendanceStatus(String displayName, boolean countsAsPresent, String colorCode) {
        this.displayName = displayName;
        this.countsAsPresent = countsAsPresent;
        this.colorCode = colorCode;
    }

    // POLYMORPHISM: Abstract method — each constant provides its own implementation
    public abstract String getSummary(String studentName);

    public String getDisplayName() { return displayName; }
    public boolean isCountsAsPresent() { return countsAsPresent; }
    public String getColorCode() { return colorCode; }
}
