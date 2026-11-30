import { HoursLabel } from "@/components/HoursProvider";
import Image from "next/image";
import Link from "next/link";
import { footerNav, restaurant } from "@/content/site";
import { DashedRule } from "./DashedRule";

const instagramHandle = `@${new URL(restaurant.instagram).pathname.split("/").filter(Boolean)[0]}`;

export function Footer() {
  return (
    <footer className="site-footer">
      <DashedRule />
      <div className="footer-cols">
        <div className="footer-group footer-col-left">
          <p>
            <HoursLabel />
          </p>
          <p>
            <a href={restaurant.maps.google}>
              {restaurant.address.street}
              <br />
              {restaurant.address.city}, {restaurant.address.region} {restaurant.address.postal}
            </a>
          </p>
          <p>
            <a href={`tel:${restaurant.phoneTel}`}>{restaurant.phone}</a>
          </p>
          <p>
            <a href={restaurant.instagram}>{instagramHandle}</a>
          </p>
          <p>
            <a href={`mailto:${restaurant.email}`}>{restaurant.email}</a>
          </p>
        </div>
        <div className="footer-group footer-col-right">
          <p className="footer-links">
            {footerNav.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </p>
          <a className="footer-mark" href="https://dcldev.com" target="_blank" rel="noopener">
            <Image src="/by-dcldev.png" alt="by dcldev" width={70} height={50} />
          </a>
        </div>
      </div>
    </footer>
  );
}
