# Card bundles

Use only data and artwork cleared for publication. Put cards.json next to the referenced images in a separate folder. Example using the existing card:

```json
[{"id":"24049024","name":"Mbappé","edition":"The World's Game · Summer Stars","pos":"LW","ovr":122,"stats":[163,154,142,156,98,138],"image":"mbappe-122.jpeg"}]
```

Stats follow PAC, SHO, PAS, DRI, DEF, PHY for outfield players and DIV, REF, HAN, KIC, POS, PHY for goalkeepers. Use a separate permanent numeric string ID per edition. Check for ID collisions with cards/catalog.js first. Matching IDs replace the existing card in place. Never reorder the catalog.

Run `python3 tools/import-cards.py /path/to/bundle`. Review the generated catalog and images, test and deploy the updated Firestore rules, then publish the catalog and images together. The importer validates structure, not authenticity or redistribution rights.
