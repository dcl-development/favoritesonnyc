import { defineArrayMember, defineField, defineType } from "sanity";
import { ClockIcon } from "@sanity/icons/Clock";
import { DayHoursField, DayHoursInput, HoursDocumentInput, SpecialDateInput } from "../components/DayHoursInput";
import { TIME_OPTIONS } from "./hoursOptions";
import {
  DAYS,
  SPECIAL_REMINDER,
  checkTimes,
  overlapProblem,
  prettyRange,
  shortTime,
  type Day,
  type Special,
} from "./hoursRules";

const timeFields = [
  defineField({ name: "closed", title: "Closed", type: "boolean", initialValue: false }),
  defineField({
    name: "opens",
    title: "Opens",
    type: "string",
    options: { list: TIME_OPTIONS },
    hidden: ({ parent }) => Boolean((parent as Day | undefined)?.closed),
  }),
  defineField({
    name: "closes",
    title: "Closes",
    type: "string",
    options: { list: TIME_OPTIONS },
    hidden: ({ parent }) => Boolean((parent as Day | undefined)?.closed),
  }),
];

function dayField(name: string, title: string) {
  return defineField({
    name,
    title,
    type: "object",
    fieldset: "weekly",
    components: { field: DayHoursField, input: DayHoursInput },
    initialValue: { closed: false, opens: "16:00", closes: "21:00" },
    fields: timeFields,
    validation: (rule) => rule.custom((value: Day | undefined) => checkTimes(value)),
  });
}

export const hours = defineType({
  name: "hours",
  title: "Opening hours",
  type: "document",
  icon: ClockIcon,
  components: { input: HoursDocumentInput },
  fieldsets: [
    {
      name: "weekly",
      title: "Weekly hours",
    },
  ],
  fields: [
    ...DAYS.map(([name, title]) => dayField(name, title)),
    defineField({
      name: "specialDates",
      title: "Special dates",
      type: "array",
      description: `Holidays or days off. ${SPECIAL_REMINDER}`,
      of: [
        defineArrayMember({
          name: "specialDate",
          title: "Special date",
          type: "object",
          components: { input: SpecialDateInput },
          initialValue: { closed: true },
          fields: [
            defineField({
              name: "date",
              title: "Date",
              type: "date",
              validation: (rule) => rule.required().error("Pick a date."),
            }),
            defineField({
              name: "until",
              title: "Until (optional)",
              type: "date",
            }),
            ...timeFields,
            defineField({
              name: "note",
              title: "Note",
              type: "string",
              validation: (rule) =>
                rule.max(25).error("Keep it to 25 characters so it fits on the sign."),
            }),
          ],
          validation: (rule) =>
            rule.custom((value: Special | undefined) => {
              if (!value?.date) return "Pick a date.";
              if (value.until && value.until <= value.date)
                return "“Until” has to be after the first date. Leave it empty for a single day.";
              return checkTimes(value);
            }),
          preview: {
            select: { date: "date", until: "until", closed: "closed", opens: "opens", closes: "closes", note: "note" },
            prepare({ date, until, closed, opens, closes, note }) {
              const when = closed ? "Closed" : `${shortTime(opens)} – ${shortTime(closes)}`;
              return { title: prettyRange(date, until), subtitle: note ? `${when} · ${note}` : when };
            },
          },
        }),
      ],
      validation: (rule) =>
        rule.custom((list: Special[] | undefined) => {
          const problem = overlapProblem(list ?? []);
          return problem ? { message: problem.message, path: [{ _key: problem.key }] } : true;
        }),
    }),
  ],
  preview: {
    prepare() {
      return { title: "Opening hours", subtitle: "Weekly hours and special dates." };
    },
  },
});
