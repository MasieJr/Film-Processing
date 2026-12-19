import { Clock, MapPin } from "lucide-react";
import { Store } from "@/lib/stores";

export default function Location({ store }: { store: Store }) {
  return (
    <section
      id="location"
      className="py-10 border-t border-ffblue dark:border-ffgreen"
    >
      <div className="p-5 space-y-4 max-w-lg mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-ffblue dark:text-ffgreen">
              Store Location
            </span>
            <h2 className="text-4xl font-bold mt-2 mb-5">Visit {store.name}</h2>
            <p className="text-gray-700 dark:text-gray-400 text-sm font-semibold text-base leading-relaxed mb-8">
              Drop off your rolls in person or post them directly to our store
              inside {store.location}. We notify you the moment your digital
              scans are ready for cloud download.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-ffblue dark:text-ffgreen shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-lg font-bold">Address</p>
                  <p className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
                    {store.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-ffblue dark:text-ffgreen shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
                  <p className="text-lg font-bold text-black dark:text-white">
                    Trading Hours
                  </p>
                  <p>Monday – Saturday: 09:00 – 19:00</p>
                  <p>Sunday & Public Holidays: 09:00 – 17:00</p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full h-80 lg:h-96 rounded-3xl bg-neutral-900 border border-ffblue dark:border-ffgreen overflow-hidden relative">
            <iframe
              title={`${store.name} Location`}
              src={store.mapUrl}
              width="100%"
              height="100%"
              style={{
                border: 0,
              }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
