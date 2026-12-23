import type { ClassGroup, Student, UserAccount, Workout, WorkoutPlan } from "@/lib/types";

export function coachClasses(user: UserAccount | null, classes: ClassGroup[]) {
  if (!user) return [];
  if (user.role !== "professor") return classes;
  const linked = user.classIds ?? [];
  return classes.filter((item) => item.coachId === user.id || linked.includes(item.id));
}

export function coachStudents(classes: ClassGroup[], students: Student[]) {
  return students.filter((student) => classes.some((item) => item.id === student.classId));
}

export function coachWorkouts(classes: ClassGroup[], workouts: Workout[]) {
  return workouts.filter((workout) => classes.some((item) => item.id === workout.classId));
}

export function coachPlans(user: UserAccount | null, plans: WorkoutPlan[]) {
  if (!user) return [];
  if (user.role !== "professor") return plans;
  return plans.filter((plan) => plan.coachId === user.id);
}
