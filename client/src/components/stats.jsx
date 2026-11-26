import { Link } from "react-router-dom";

function Stats() {

  const stats = [
    {
      number: "Track",
      title: "Daily expenses",
      path: "/expense",
    },

    {
      number: "Save",
      title: "Goals that grow",
      path: "/goals",
    },

    {
      number: "Learn",
      title: "Official schemes",
      path: "/schemes",
    },

    {
      number: "Review",
      title: "Monthly activity",
      path: "/dashboard",
    },
  ];

  return (
    <section className="bg-black text-white py-20">

      <div className="max-w-7xl mx-auto px-8">

        {/* Heading */}
        <div className="text-center mb-16">

          <h2 className="text-5xl font-bold">
            Why Choose <span className="text-green-400">FinBuddy</span>
          </h2>

          <p className="text-gray-400 mt-4 text-lg">
            Built to simplify financial management for everyone.
          </p>

        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

          {stats.map((item) => (
            <Link
              key={item.title}
              to={item.path}
              className="motion-card block rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center"
            >

              <h2 className="text-3xl font-bold text-green-400 mb-4">
                {item.number}
              </h2>

              <p className="text-gray-400 text-lg">
                {item.title}
              </p>

            </Link>
          ))}

        </div>

      </div>

    </section>
  );
}

export default Stats;