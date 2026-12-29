import React from 'react';

declare module 'next/types.js' {
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type Metadata = any;
  export type Viewport = any;
}

declare module 'next/server.js' {
  export class NextRequest {
    headers: Headers;
    cookies: any;
    nextUrl: URL;
    url: string;
    json(): Promise<any>;
    text(): Promise<string>;
    [key: string]: any;
  }
  export class NextResponse {
    static json(body: any, init?: ResponseInit): any;
    static redirect(url: string | URL, init?: number | ResponseInit): any;
    static next(init?: any): any;
    cookies: any;
    [key: string]: any;
  }
}

declare module 'next/link' {
  export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string | any;
    replace?: boolean;
    scroll?: boolean;
    prefetch?: boolean;
    children?: React.ReactNode;
    className?: string;
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
    target?: string;
    rel?: string;
  }
  const Link: React.ForwardRefExoticComponent<LinkProps & React.RefAttributes<HTMLAnchorElement>>;
  export default Link;
}

declare module 'next/navigation' {
  export function useRouter(): {
    push(href: string, options?: any): void;
    replace(href: string, options?: any): void;
    refresh(): void;
    back(): void;
    forward(): void;
    prefetch(href: string): void;
  };
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function useParams<T = Record<string, string | string[]>>(): T;
  export function redirect(url: string): never;
  export function notFound(): never;
}

declare module 'next/image' {
  export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string | any;
    alt: string;
    width?: number | `${number}`;
    height?: number | `${number}`;
    fill?: boolean;
    loader?: any;
    quality?: number | `${number}`;
    priority?: boolean;
    loading?: 'lazy' | 'eager';
    placeholder?: 'blur' | 'empty';
    blurDataURL?: string;
    unoptimized?: boolean;
  }
  const Image: React.FC<ImageProps>;
  export default Image;
}

declare module 'next/headers' {
  export function cookies(): Promise<any>;
  export function headers(): Promise<Headers>;
}

declare module 'next/font/google' {
  export function Inter(options?: any): { className: string; variable: string; style: any };
  export function Space_Grotesk(options?: any): { className: string; variable: string; style: any };
}

declare module 'next' {
  export interface NextConfig {
    [key: string]: any;
  }
  export type Metadata = any;
  export type Viewport = any;
  const next: any;
  export default next;
}
