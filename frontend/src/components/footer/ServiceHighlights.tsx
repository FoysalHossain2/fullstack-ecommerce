import type { ComponentType } from 'react';
import { KeyIcon, PackageIcon, SupportIcon, TruckIcon, type IconProps } from '../icons';
import type { ServiceIconKey, ServiceItem } from '@/api/content/types';

const iconMap: Record<ServiceIconKey, ComponentType<IconProps>> = {
  package: PackageIcon,
  truck: TruckIcon,
  key: KeyIcon,
  support: SupportIcon,
};

export interface ServiceHighlightsProps {
  services: ServiceItem[];
}

export default function ServiceHighlights({ services }: ServiceHighlightsProps) {
  return (
    <div className="footer-highlights">
      <div className="container">
        <ul className="highlights">
          {services.map(({ icon, title, text }) => {
            const Icon = iconMap[icon];
            return (
              <li className="highlight" key={title}>
                <span className="highlight__icon">
                  <Icon />
                </span>
                <div>
                  <h3 className="highlight__title">{title}</h3>
                  <p className="highlight__text">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
