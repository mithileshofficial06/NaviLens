var POIData = {
  isTamil: false,
  pois: [
    {
      id: "murugan",
      name: "Murugan Idly",
      name_tamil: "முருகன் இட்லி",
      lat: 13.0609,
      lng: 80.2337,
      category: "food",
      badge: "Since 1952",
      description: "3rd generation family · Featured in The Hindu",
      opens: 6,
      closes: 23,
      radius: 100
    },
    {
      id: "maaran",
      name: "Maaran Parotta",
      name_tamil: "மாரன் பரோட்டா",
      lat: 13.0631,
      lng: 80.2712,
      category: "food",
      badge: "Since 1987",
      description: "Legend of Pondy Bazaar · Open late nights",
      opens: 18,
      closes: 2,
      radius: 100
    },
    {
      id: "parthasarathy",
      name: "Parthasarathy Temple",
      name_tamil: "பார்த்தசாரதி கோவில்",
      lat: 13.0651,
      lng: 80.2686,
      category: "heritage",
      badge: "8th Century",
      description: "Built by Pallava King Narasimhavarman II",
      opens: 6,
      closes: 21,
      radius: 150
    },
    {
      id: "marina",
      name: "Marina Beach",
      name_tamil: "மெரினா கடற்கரை",
      lat: 13.0500,
      lng: 80.2824,
      category: "navigation",
      badge: "World's longest urban beach",
      description: "13km of coastline · Best at sunrise",
      opens: 0,
      closes: 24,
      radius: 200
    }
  ]
};

// ✅ FIX: expose to global so all other scripts can access it
if (typeof global !== "undefined") {
  global.POIData = POIData;
}