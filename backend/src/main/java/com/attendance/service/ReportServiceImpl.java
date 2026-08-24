package com.attendance.service;

import com.attendance.dto.ReportDTO;
import com.attendance.model.AttendanceRecord;
import com.attendance.model.AttendanceStatus;
import com.attendance.model.Student;
import com.attendance.repository.AttendanceRecordRepository;
import com.attendance.repository.AttendanceSessionRepository;
import com.attendance.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * POLYMORPHISM: Implements ReportService — fully decoupled from AttendanceServiceImpl.
 * Both implement different interfaces, demonstrating polymorphic service design.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository recordRepository;
    private final AttendanceSessionRepository sessionRepository;

    @Override
    public ReportDTO getStudentReport(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + studentId));
        List<AttendanceRecord> records = recordRepository.findByStudentId(studentId);
        return buildStudentReport(student, records);
    }

    @Override
    public ReportDTO getStudentReportByDateRange(Long studentId, LocalDate start, LocalDate end) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + studentId));
        List<AttendanceRecord> records = recordRepository.findByStudentIdAndDateRange(studentId, start, end);
        return buildStudentReport(student, records);
    }

    @Override
    public List<ReportDTO> getAllStudentReports() {
        return studentRepository.findAll().stream()
                .map(student -> {
                    List<AttendanceRecord> records = recordRepository.findByStudentId(student.getId());
                    return buildStudentReport(student, records);
                })
                .collect(Collectors.toList());
    }

    @Override
    public ReportDTO getDashboardSummary() {
        ReportDTO summary = new ReportDTO();
        summary.setTotalStudents(studentRepository.count());
        summary.setActiveSessions(sessionRepository.count());

        List<Student> students = studentRepository.findAll();
        if (!students.isEmpty()) {
            double avgRate = students.stream()
                    .mapToDouble(s -> {
                        List<AttendanceRecord> records = recordRepository.findByStudentId(s.getId());
                        if (records.isEmpty()) return 0.0;
                        long present = records.stream().filter(r -> r.getStatus().isCountsAsPresent()).count();
                        return (double) present / records.size() * 100;
                    })
                    .average()
                    .orElse(0.0);
            summary.setAverageAttendanceRate(Math.round(avgRate * 100.0) / 100.0);

            long perfect = students.stream()
                    .filter(s -> {
                        List<AttendanceRecord> records = recordRepository.findByStudentId(s.getId());
                        if (records.isEmpty()) return false;
                        return records.stream().allMatch(r -> r.getStatus().isCountsAsPresent());
                    })
                    .count();
            summary.setPerfectAttendanceCount(perfect);
        }

        // Department averages
        Map<String, Double> deptAverages = new HashMap<>();
        List<String> departments = studentRepository.findAllDepartments();
        for (String dept : departments) {
            List<Student> deptStudents = studentRepository.findByDepartment(dept);
            double avg = deptStudents.stream()
                    .mapToDouble(s -> {
                        List<AttendanceRecord> records = recordRepository.findByStudentId(s.getId());
                        if (records.isEmpty()) return 0.0;
                        long present = records.stream().filter(r -> r.getStatus().isCountsAsPresent()).count();
                        return (double) present / records.size() * 100;
                    })
                    .average().orElse(0.0);
            deptAverages.put(dept, Math.round(avg * 100.0) / 100.0);
        }
        summary.setDepartmentAverages(deptAverages);
        return summary;
    }

    @Override
    public List<ReportDTO> getLowAttendanceStudents(double threshold) {
        return studentRepository.findAll().stream()
                .map(student -> {
                    List<AttendanceRecord> records = recordRepository.findByStudentId(student.getId());
                    return buildStudentReport(student, records);
                })
                .filter(r -> r.getAttendancePercentage() < threshold)
                .collect(Collectors.toList());
    }

    // ENCAPSULATION: Private builder — callers never see the raw computation
    private ReportDTO buildStudentReport(Student student, List<AttendanceRecord> records) {
        ReportDTO report = new ReportDTO();
        report.setStudentId(student.getId());
        report.setStudentName(student.getFirstName() + " " + student.getLastName());
        report.setStudentNumber(student.getStudentId());
        report.setDepartment(student.getDepartment());
        report.setYearLevel(student.getYearLevel());
        report.setTotalSessions(records.size());

        long present = records.stream().filter(r -> r.getStatus() == AttendanceStatus.PRESENT).count();
        long late = records.stream().filter(r -> r.getStatus() == AttendanceStatus.LATE).count();
        long absent = records.stream().filter(r -> r.getStatus() == AttendanceStatus.ABSENT).count();
        long excused = records.stream().filter(r -> r.getStatus() == AttendanceStatus.EXCUSED).count();

        report.setPresentCount(present);
        report.setLateCount(late);
        report.setAbsentCount(absent);
        report.setExcusedCount(excused);

        double percentage = records.isEmpty() ? 0.0
                : (double) (present + late) / records.size() * 100;
        report.setAttendancePercentage(Math.round(percentage * 100.0) / 100.0);
        report.setPerformanceGrade(calculateGrade(percentage));

        List<ReportDTO.SessionSummaryDTO> breakdown = records.stream()
                .map(r -> {
                    ReportDTO.SessionSummaryDTO s = new ReportDTO.SessionSummaryDTO();
                    s.setSessionId(r.getSession().getId());
                    s.setSubject(r.getSession().getSubject());
                    s.setSessionDate(r.getSession().getSessionDate().toString());
                    s.setStatus(r.getStatus().getDisplayName());
                    s.setStatusColor(r.getStatus().getColorCode());
                    s.setRemarks(r.getRemarks());
                    return s;
                })
                .collect(Collectors.toList());
        report.setSessionBreakdown(breakdown);
        return report;
    }

    // POLYMORPHISM: Grade calculation encapsulated — could be overridden in a subclass
    protected String calculateGrade(double percentage) {
        if (percentage >= 95) return "Excellent";
        if (percentage >= 85) return "Good";
        if (percentage >= 75) return "Satisfactory";
        if (percentage >= 60) return "Needs Improvement";
        return "At Risk";
    }
}
