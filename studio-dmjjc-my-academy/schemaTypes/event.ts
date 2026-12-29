import {defineField, defineType} from 'sanity'
import {CalendarMemberPreview} from '../components/MemberPreview'

export const event = defineType({
  name: 'event',
  title: 'Calendar entry',
  type: 'document',
  groups: [
    {name: 'details', title: 'Calendar details', default: true},
    {name: 'schedule', title: 'Class schedule impact'},
    {name: 'publishing', title: 'Publishing & alerts'},
  ],
  fields: [
    defineField({name: 'title', group: 'details', title: 'Title', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({
      name: 'slug', group: 'details',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      hidden: true,
      description: 'Kept for existing entries; generated identifiers are used if no slug is present.',
    }),
    defineField({name: 'startDate', group: 'details', title: 'Start Date', type: 'date', validation: (Rule) => Rule.required()}),
    defineField({name: 'endDate', group: 'details', title: 'End date (optional)', type: 'date', validation: Rule => Rule.custom((value, context) => !value || typeof context.document?.startDate !== 'string' || value >= context.document.startDate ? true : 'End date cannot precede start date')}),
    defineField({name: 'time', group: 'details', title: 'Time', type: 'string'}),
    defineField({
      name: 'location', group: 'details',
      title: 'Location',
      type: 'string',
      initialValue: 'Del Mar Jiu-Jitsu Club',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'eventType', group: 'details',
      title: 'What is the occasion?',
      description: 'Choose the calendar category. Class cancellations or open mats are set separately just below.',
      type: 'string',
      options: {
        list: [
          {title: 'Club event / gathering', value: 'In-House Event'},
          {title: 'Tournament / competition', value: 'Tournament'},
          {title: 'Seminar', value: 'Seminar'},
          {title: 'Holiday / observance', value: 'Holiday'},
          {title: 'Schedule change', value: 'Special Schedule'},
          {title: 'Closure (legacy)', value: 'Closure'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'scheduleImpact',
      title: 'What happens to regular classes?',
      type: 'string',
      group: 'details',
      description: 'This applies to the entire date range unless a different day is specified below. The app derives Today’s Status from this entry; no separate status or announcement is needed.',
      options: {list: [
        {title: 'Regular classes — no change', value: 'regular'},
        {title: 'Modified classes / special open mat', value: 'modified'},
        {title: 'No regular classes — closed', value: 'closed'},
      ], layout: 'radio'},
      initialValue: 'regular',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'dayOverrides',
      title: 'Different schedule on a specific date (optional)',
      description: 'For a multi-day entry, add a different schedule for only the dates that need one. For example, Christmas Eve modified, Christmas Day closed.',
      type: 'array',
      group: 'schedule',
      of: [{
        type: 'object', name: 'dayOverride', title: 'Day-specific schedule',
        fields: [
          defineField({name: 'date', title: 'Date', type: 'date', validation: Rule => Rule.required()}),
          defineField({name: 'impact', title: 'Class impact', type: 'string', options: {list: [
            {title: 'Regular classes', value: 'regular'}, {title: 'Modified classes', value: 'modified'}, {title: 'No regular classes', value: 'closed'},
          ]}, validation: Rule => Rule.required()}),
          defineField({name: 'message', title: 'Schedule details for this date', type: 'text', rows: 3, description: 'E.g. Adult open mat at 10 AM. No kids classes.'}),
        ],
        preview: {select: {title: 'date', subtitle: 'impact'}},
      }],
      validation: Rule => Rule.custom((value, context) => {
        const rows=(value || []) as Array<{date?: string; impact?: string}>;
        const start=context.document?.startDate, end=context.document?.endDate || start;
        if (rows.some(row=>!row.date)) return 'Choose a date for each override';
        const dates=rows.map(row=>row.date);
        if (new Set(dates).size!==dates.length) return 'Use one override per date';
        if (typeof start==='string' && typeof end==='string' && rows.some(row=>row.date!<start || row.date!>end)) return 'Choose only dates within the calendar entry range';
        return true;
      }),
    }),
    defineField({
      name: 'description', group: 'details',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'statusBadge', group: 'details',
      title: 'Status Badge',
      type: 'string',
      description: 'Legacy callout. Class impact now produces its own badge.',
      hidden: ({document}) => !document?.statusBadge,
    }),
    defineField({
      name: 'audience', group: 'details',
      title: 'Audience',
      type: 'string',
      description: 'Optional. Example: All Students, Kids Program, Adults, Parents.',
    }),
    defineField({
      name: 'publishAt', title: 'Show in the app from (optional)', type: 'datetime', group: 'publishing',
      description: 'Leave blank to show as soon as you publish. Set a future date and time and then publish the document; the Community App and its push alert stay hidden until then. Verify the displayed time zone before publishing.',
    }),
    defineField({
      name: 'sendPushAlert',
      title: 'Send a push alert on publish',
      type: 'boolean',
      group: 'publishing',
      description: 'For new calendar entries, sends an alert only when enabled. Existing calendar records keep their legacy alert rules until reviewed.',
      initialValue: false,
    }),
    defineField({
      name: 'sendReminders',
      title: 'Send day-before and morning-of reminders',
      group: 'publishing',
      type: 'boolean',
      initialValue: false,
      description: 'Optional scheduled reminders before the entry’s start date. New calendar entries do not send reminders unless enabled.',
    }),
    defineField({
      name: 'registrationUrl',
      title: 'Registration / Details URL (legacy)',
      type: 'url',
      description: 'Existing legacy link. Prefer Button Label and Button URL for new content.',
      group: 'publishing',
      hidden: ({document}) => !document?.registrationUrl,
    }),
    defineField({
      name: 'showCta',
      group: 'publishing',
      title: 'Show CTA Button',
      type: 'boolean',
      description: 'Turn this on to add a button/link to this event.',
      initialValue: false,
    }),
    defineField({
      name: 'ctaLabel',
      group: 'publishing',
      title: 'Button Label',
      type: 'string',
      description: 'Example: RSVP, Register, View Details.',
      hidden: ({document}) => !document?.showCta,
    }),
    defineField({
      name: 'ctaUrl',
      group: 'publishing',
      title: 'Button URL',
      type: 'url',
      description: 'Add the destination URL for the button.',
      hidden: ({document}) => !document?.showCta,
    }),
    defineField({name:'memberPreview',title:'Member-facing preview',type:'string',readOnly:true,group:'publishing',components:{input:CalendarMemberPreview}}),
    defineField({name: 'image', group: 'details', title: 'Image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'isFeatured', title: 'Featured (legacy)', type: 'boolean', group: 'publishing', hidden: true}),
  ],
  preview: {
    select: {title: 'title', eventType: 'eventType', startDate: 'startDate', impact: 'scheduleImpact', media: 'image'},
    prepare({title, eventType, startDate, impact, media}) {
      return {
        title,
        subtitle: `${startDate || ''} · ${eventType || 'Calendar'} · ${impact || 'Legacy impact'}`,
        media,
      }
    },
  },
})
