interface Cat {
	id: string;
	series: number;
	number: number;
	name: string;
	image: string;
	sightings: number;
	latitude?: number;
	longitude?: number;
	artistName?: string;
	artistUrl?: string;
	uploader?: string;
	releaser?: string;
}

interface CatLocation {
	latitude: number;
	longitude: number;
}

type Role =
	| {
			type: 'admin';
	  }
	| {
			type: 'uploader';
			series: number;
	  };
