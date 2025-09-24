import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Calendar as CalendarIcon, Clock, MapPin, Book, Plus, Edit, Trash2, CheckCircle, Clock4, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const plannerEntrySchema = z.object({
  lessonPlanId: z.string().optional(),
  className: z.string().min(1, "Class name is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  timeSlot: z.string().optional(),
  room: z.string().optional(),
  notes: z.string().optional(),
  prepStatus: z.enum(['not_started', 'in_progress', 'complete']).default('not_started')
});

type PlannerEntry = {
  id: string;
  className: string;
  date: string;
  timeSlot?: string;
  room?: string;
  notes?: string;
  prepStatus: 'not_started' | 'in_progress' | 'complete';
  lessonPlan?: {
    id: string;
    title: string;
    subject: string;
    topic: string;
  };
};

type LessonPlan = {
  id: string;
  title: string;
  subject: string;
  topic: string;
};

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PlannerEntry | null>(null);
  const queryClient = useQueryClient();

  // Format dates for API
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  // Get start and end of current month for API call
  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

  // Fetch planner entries for current month
  const { data: entries = [], isLoading } = useQuery({
    queryKey: [`/api/calendar/entries?startDate=${formatDate(startOfMonth)}&endDate=${formatDate(endOfMonth)}`],
  });

  // Fetch available lesson plans
  const { data: lessonPlans = [] } = useQuery<LessonPlan[]>({
    queryKey: ["/api/calendar/lesson-plans"],
  });

  // Create planner entry mutation
  const createEntryMutation = useMutation({
    mutationFn: async (data: z.infer<typeof plannerEntrySchema>) => {
      return await apiRequest("POST", "/api/calendar/entries", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      setIsAddDialogOpen(false);
      form.reset();
    },
  });

  // Update planner entry mutation
  const updateEntryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<z.infer<typeof plannerEntrySchema>> }) => {
      return await apiRequest("PUT", `/api/calendar/entries/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      setEditingEntry(null);
    },
  });

  // Delete planner entry mutation
  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/calendar/entries/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });

  const form = useForm<z.infer<typeof plannerEntrySchema>>({
    resolver: zodResolver(plannerEntrySchema),
    defaultValues: {
      date: formatDate(selectedDate),
      prepStatus: 'not_started'
    },
  });

  // Update form when selected date changes
  useEffect(() => {
    form.setValue('date', formatDate(selectedDate));
  }, [selectedDate, form]);

  const onSubmit = (data: z.infer<typeof plannerEntrySchema>) => {
    if (editingEntry) {
      updateEntryMutation.mutate({ id: editingEntry.id, data });
    } else {
      createEntryMutation.mutate(data);
    }
  };

  // Generate calendar grid
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getEntriesForDate = (date: Date) => {
    const dateStr = formatDate(date);
    return (entries as PlannerEntry[]).filter((entry: PlannerEntry) => entry.date === dateStr);
  };

  const getPrepStatusIcon = (status: string) => {
    switch (status) {
      case 'complete': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock4 className="h-4 w-4 text-yellow-500" />;
      default: return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getPrepStatusText = (status: string) => {
    switch (status) {
      case 'complete': return 'Complete';
      case 'in_progress': return 'In Progress';
      default: return 'Not Started';
    }
  };

  return (
    <div className="space-y-6" data-testid="calendar-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="calendar-title">Teacher Calendar</h1>
          <p className="text-muted-foreground">Manage your lesson schedule and preparation</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-lesson">
              <Plus className="mr-2 h-4 w-4" />
              Schedule Lesson
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule New Lesson</DialogTitle>
              <DialogDescription>
                Add a lesson to your calendar for {formatDate(selectedDate)}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="className"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Year 9 Science" {...field} data-testid="input-class-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="lessonPlanId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Plan (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-lesson-plan">
                            <SelectValue placeholder="Select a lesson plan" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {lessonPlans.map((plan) => (
                            <SelectItem key={plan.id} value={plan.id}>
                              {plan.title} - {plan.subject}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="timeSlot"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Slot</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Period 1" {...field} data-testid="input-time-slot" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="room"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Room</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Lab 1" {...field} data-testid="input-room" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Additional notes..." {...field} data-testid="input-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createEntryMutation.isPending} data-testid="button-save-lesson">
                    {createEntryMutation.isPending ? "Saving..." : "Save Lesson"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </CardTitle>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                    data-testid="button-prev-month"
                  >
                    ←
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date())}
                    data-testid="button-today"
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                    data-testid="button-next-month"
                  >
                    →
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {generateCalendarDays().map((date, index) => {
                  if (!date) {
                    return <div key={index} className="p-2 h-24" />;
                  }

                  const dayEntries = getEntriesForDate(date);
                  const isSelected = formatDate(date) === formatDate(selectedDate);
                  const isToday = formatDate(date) === formatDate(new Date());

                  return (
                    <div
                      key={index}
                      className={`p-2 h-24 border rounded cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary/10 border-primary' : 'border-border hover:bg-accent'
                      } ${isToday ? 'bg-accent' : ''}`}
                      onClick={() => setSelectedDate(date)}
                      data-testid={`calendar-day-${date.getDate()}`}
                    >
                      <div className="text-sm font-medium mb-1">{date.getDate()}</div>
                      <div className="space-y-1">
                        {dayEntries.slice(0, 2).map((entry: PlannerEntry) => (
                          <div
                            key={entry.id}
                            className="text-xs p-1 bg-primary/10 text-primary rounded truncate"
                            title={`${entry.className} - ${entry.timeSlot || 'No time'}`}
                          >
                            {entry.className}
                          </div>
                        ))}
                        {dayEntries.length > 2 && (
                          <div className="text-xs text-muted-foreground">
                            +{dayEntries.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Selected Date Details */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </CardTitle>
              <CardDescription>
                {getEntriesForDate(selectedDate).length} lesson(s) scheduled
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {getEntriesForDate(selectedDate).map((entry: PlannerEntry) => (
                  <Card key={entry.id} className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="font-medium" data-testid={`text-class-${entry.id}`}>{entry.className}</div>
                        {entry.lessonPlan && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Book className="h-3 w-3" />
                            {entry.lessonPlan.title}
                          </div>
                        )}
                        {entry.timeSlot && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {entry.timeSlot}
                          </div>
                        )}
                        {entry.room && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {entry.room}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          {getPrepStatusIcon(entry.prepStatus)}
                          <span className="text-sm">{getPrepStatusText(entry.prepStatus)}</span>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingEntry(entry);
                            form.setValue('className', entry.className);
                            form.setValue('date', entry.date);
                            form.setValue('timeSlot', entry.timeSlot || '');
                            form.setValue('room', entry.room || '');
                            form.setValue('notes', entry.notes || '');
                            form.setValue('prepStatus', entry.prepStatus);
                            form.setValue('lessonPlanId', entry.lessonPlan?.id || '');
                            setIsAddDialogOpen(true);
                          }}
                          data-testid={`button-edit-${entry.id}`}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteEntryMutation.mutate(entry.id)}
                          data-testid={`button-delete-${entry.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                {getEntriesForDate(selectedDate).length === 0 && (
                  <div className="text-center text-muted-foreground py-4">
                    No lessons scheduled for this date
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}