import { Camera, Film, Hd, ImageDown, Images, Printer } from "lucide-react";

const services = [
  {
    id: 1,
    service: "Email in High Resolution",
    description:
      "High-resolution digital images from your film or slides suitable for large-format printing.",
    price: "R200",
    icon: <Hd />,
  },
  {
    id: 2,
    service: "Email in Low Resolution",
    description:
      "Digital images from your film or slides optimized for social media sharing and small prints.",
    price: "R180",
    icon: <ImageDown />,
  },
  {
    id: 3,
    service: "Print and Email in High Resolution",
    description:
      "Get both high-resolution printed photos and digital scans at a discounted combo price.",
    price: "R329",
    icon: <Camera />,
  },
  {
    id: 4,
    service: "Print Only",
    description:
      "High-resolution physical prints produced in your preferred size.",
    price: "R329",
    icon: <Printer />,
  },
  {
    id: 5,
    service: "Develop Only",
    description:
      "Chemical processing of your film roll only. Receive developed negatives ready for personal scanning.",
    price: "R95",
    icon: <Film />,
  },
  {
    id: 6,
    service: "Mounted slides",
    description:
      "Prints or digital scans processed directly from positive slide film or mounted frames.",
    price: "R25",
    icon: <Images />,
  },
];

export default function Services() {
  return (
    <section
      id="services"
      className="py-10 border-t border-ffblue dark:border-ffgreen"
    >
      <div className="p-5 space-y-4 max-w-lg mx-auto">
        <div className="max-w-2xl mx-auto mb-10">
          <h2 className="text-4xl font-bold tracking-tight">
            Services Offered
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-5 rounded-3xl dark:bg-[#252525] bg-gray-50 border border-ffblue dark:border-ffgreen hover:border-neutral-700 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-ffblue/10 text-ffblue dark:bg-ffgreen/10 dark:text-ffgreen flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {service.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{service.service}</h3>
                <p className="text-gray-700 dark:text-gray-400 text-sm font-semibold leading-relaxed mb-6">
                  {service.description}
                </p>
              </div>
              <div className="border-t border-ffblue dark:border-ffgreen pt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-400">
                  From
                </span>
                <span className="text-lg font-bold">{service.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
