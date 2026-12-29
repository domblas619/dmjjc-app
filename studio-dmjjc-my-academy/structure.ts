import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Community App')
    .items([
      S.documentTypeListItem('event').title('Calendar'),
      S.documentTypeListItem('announcement').title('Announcements'),
      S.documentTypeListItem('video').title('Training Videos'),
      S.divider(),
      S.documentTypeListItem('siteStatus').title('Advanced · Manual status overrides'),
    ])
