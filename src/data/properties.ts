import type { ImageMetadata } from 'astro';
import photo983 from '../assets/properties/983_queen_st_e.png';
import photo654 from '../assets/properties/654_queen_st_w.png';
import photo781 from '../assets/properties/781_queen_st_w.png';
import photo761 from '../assets/properties/761_queen_st_w.png';
import pilot1 from '../assets/tenants/pilot_coffee_roasters1.jpg';
import pilot2 from '../assets/tenants/pilot_coffee_roasters2.webp';
import gardens1 from '../assets/tenants/gardens_path1.webp';
import gardens2 from '../assets/tenants/gardens_path2.webp';

export interface Photo {
    src: ImageMetadata;
    alt: string;
}

export interface Tenant {
    name: string;
    url: string;
}

export interface Property {
    /** Page address: /<slug>.html */
    slug: string;
    address: string;
    purchased: string;
    size: string;
    type: string;
    /** The first photo is also the portfolio card */
    photos: [Photo, ...Photo[]];
    tenants: Tenant[];
    /** Name the tenants in the search description */
    featureTenants?: boolean;
    /** 1200x630 preview for shared links, in /public */
    shareImage?: string;
}

// Shown in this order on the homepage; "Next property" follows it too.
export const properties: Property[] = [
    {
        slug: 'property-983-queen-st-e',
        address: '983 Queen Street East',
        purchased: '2025',
        size: '5,261 SF',
        type: 'Retail & Residential',
        photos: [
            { src: photo983, alt: '983 Queen Street East' },
            { src: pilot1, alt: 'Pilot Coffee Roasters at 983 Queen Street East' },
            { src: pilot2, alt: 'Pilot Coffee Roasters at 983 Queen Street East' },
            { src: gardens1, alt: "Garden's Path Floral Design at 983 Queen Street East" },
            { src: gardens2, alt: "Garden's Path Floral Design at 983 Queen Street East" },
        ],
        tenants: [
            { name: 'Pilot Coffee Roasters', url: 'https://www.instagram.com/pilotcoffee/' },
            { name: "Garden's Path Floral Design", url: 'https://www.instagram.com/gardens_path/' },
        ],
        featureTenants: true,
        shareImage: '/images/share/983_queen_st_e.jpg',
    },
    {
        slug: 'property-654-queen-st-w',
        address: '654 Queen Street West',
        purchased: '2026',
        size: '3,182 SF',
        type: 'Retail & Residential',
        photos: [{ src: photo654, alt: '654 Queen Street West' }],
        tenants: [{ name: 'Scoops Unlimited', url: 'https://www.instagram.com/devonhouse.iscream/?hl=en' }],
        shareImage: '/images/share/654_queen_st_w.jpg',
    },
    {
        slug: 'property-781-queen-st-w',
        address: '781 Queen Street West',
        purchased: '2026',
        size: '4,698 SF',
        type: 'Retail & Residential',
        photos: [{ src: photo781, alt: '781 Queen Street West' }],
        tenants: [{ name: 'MYNC Beauty', url: 'https://www.instagram.com/myncbeauty/?hl=en' }],
        shareImage: '/images/share/781_queen_st_w.jpg',
    },
    {
        slug: 'property-761-queen-st-w',
        address: '761 Queen Street West',
        purchased: '2026',
        size: '24,815 SF',
        type: 'Retail & Office',
        photos: [{ src: photo761, alt: '761 Queen Street West' }],
        tenants: [
            { name: 'Behaviour', url: 'https://www.behaviour.com/' },
            { name: 'B-Stretched', url: 'https://www.bstretched.com/' },
        ],
    },
];

export const propertyPath = (property: Property) => `/${property.slug}.html`;
