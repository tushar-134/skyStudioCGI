export type ProjectCategory = 'exterior' | 'interior';

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  heroImage: string;
  heroImageAlt: string;
  heroWidth: number;
  heroHeight: number;
  images: ProjectImage[];
  cgiCredit: string;
  architectCredit?: string;
  description: string;
}

const image = (src: string, alt: string, width: number, height: number): ProjectImage => ({
  src: `/images/${src}`,
  alt,
  width,
  height,
});

// Descriptive collection labels are editorial, not official project names.
export const projects: Project[] = [
  {
    slug: 'residential-exterior',
    title: 'Residential Exterior',
    category: 'exterior',
    heroImage: '/images/residential-exterior-01.jpg',
    heroImageAlt:
      'Architectural CGI of a pale stone residence with a symmetrical entrance, arched portico and evening lighting.',
    heroWidth: 1440,
    heroHeight: 900,
    images: [
      image(
        'residential-exterior-01.jpg',
        'Architectural CGI of a pale stone residence with a symmetrical entrance, arched portico and evening lighting.',
        1440,
        900,
      ),
    ],
    cgiCredit: 'Sky Studio CGI',
    description:
      'An exterior visualization composed around a formal entrance, layered stone detailing and warm evening light.',
  },
  {
    slug: 'courtyard-residence',
    title: 'Courtyard Residence',
    category: 'exterior',
    heroImage: '/images/courtyard-residence-01.jpg',
    heroImageAlt:
      'CGI of a landscaped courtyard residence with warm-toned facades, flowering trees and a long reflecting pool.',
    heroWidth: 1440,
    heroHeight: 810,
    images: [
      image(
        'courtyard-residence-01.jpg',
        'CGI of a landscaped courtyard residence with warm-toned facades, flowering trees and a long reflecting pool.',
        1440,
        810,
      ),
      image(
        'courtyard-residence-02.jpg',
        'Frontal CGI view across the reflecting pool toward the courtyard residence entrance, flowering trees and colonnade.',
        1440,
        810,
      ),
    ],
    cgiCredit: 'Sky Studio CGI',
    description:
      'A pair of exterior views tracing the courtyard, its reflecting pool and the architecture around it.',
  },
  {
    slug: 'mandir',
    title: 'Mandir Interior',
    category: 'interior',
    heroImage: '/images/mandir-interior-01.jpg',
    heroImageAlt:
      'CGI of a mandir interior with a stone feature wall, dark wood cabinetry, a chandelier and a central shrine.',
    heroWidth: 1440,
    heroHeight: 1800,
    images: [
      image(
        'mandir-interior-01.jpg',
        'CGI of a mandir interior with a stone feature wall, dark wood cabinetry, a chandelier and a central shrine.',
        1440,
        1800,
      ),
      image(
        'mandir-interior-02.jpg',
        'Angled CGI view of the mandir interior showing its arched shrine, sculpted ceiling and pale stone floor.',
        1440,
        1440,
      ),
    ],
    cgiCredit: '@skystudiocgi',
    architectCredit: '@studioarchysto',
    description:
      'Interior CGI views of a mandir, with layered arches, decorative stonework and warm illuminated details.',
  },
  {
    slug: 'residential-interiors',
    title: 'Residential Interior Selection',
    category: 'interior',
    heroImage: '/images/dining-interior-01.jpg',
    heroImageAlt:
      'CGI of a contemporary dining room with sculptural lighting, marble finishes, a long table and upholstered chairs.',
    heroWidth: 1440,
    heroHeight: 1309,
    images: [
      image(
        'dining-interior-01.jpg',
        'CGI of a contemporary dining room with sculptural lighting, marble finishes, a long table and upholstered chairs.',
        1440,
        1309,
      ),
      image(
        'living-interior-01.jpg',
        'CGI of a contemporary living room with a curved sofa, bronze-toned wall detailing and full-height windows.',
        1440,
        982,
      ),
      image(
        'feature-wall-interior-01.jpg',
        'CGI of a living space with a circular mirror, dark timber wall slats and a sculptural red console.',
        1440,
        1028,
      ),
      image(
        'living-interior-02.jpg',
        'CGI of a residential lounge with a curved cream sofa, burgundy accent chair and dark stone floor.',
        1440,
        1028,
      ),
    ],
    cgiCredit: 'Sky Studio CGI',
    description:
      'A selection of residential interior visualizations exploring dining, lounge and feature-wall compositions.',
  },
  {
    slug: 'restaurant-interior',
    title: 'Restaurant Interior',
    category: 'interior',
    heroImage: '/images/restaurant-interior-01.jpg',
    heroImageAlt:
      'CGI of a restaurant lounge with a sculptural patterned ceiling, illuminated bar and blue-toned seating.',
    heroWidth: 1440,
    heroHeight: 1440,
    images: [
      image(
        'restaurant-interior-01.jpg',
        'CGI of a restaurant lounge with a sculptural patterned ceiling, illuminated bar and blue-toned seating.',
        1440,
        1440,
      ),
      image(
        'restaurant-interior-02.jpg',
        'Closer CGI view of the restaurant bar, backlit shelving, dark ceiling and reflective counter.',
        1440,
        1440,
      ),
    ],
    cgiCredit: 'Sky Studio CGI',
    description:
      'Restaurant interior CGI with a dark reflective palette, a backlit bar and a detailed ceiling composition.',
  },
  {
    slug: 'reception-interior',
    title: 'Reception Interior',
    category: 'interior',
    heroImage: '/images/reception-interior-01.jpg',
    heroImageAlt:
      'CGI of an ornate reception interior with a tall chandelier, pale carved wall panels and a central desk.',
    heroWidth: 1440,
    heroHeight: 1080,
    images: [
      image(
        'reception-interior-01.jpg',
        'CGI of an ornate reception interior with a tall chandelier, pale carved wall panels and a central desk.',
        1440,
        1080,
      ),
      image(
        'reception-interior-02.jpg',
        'Wide CGI view of a reception interior with a tall chandelier, patterned wall panels and a central desk.',
        1440,
        1080,
      ),
    ],
    cgiCredit: 'Sky Studio CGI',
    description:
      'Two reception interior views emphasizing scale, patterned surfaces, a central desk and chandelier lighting.',
  },
];
