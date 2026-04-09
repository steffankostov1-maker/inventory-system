\# Property Types



There are 4 types of rentable places:



1\. Warehouses (WH)

2\. Small Warehouses (SWH)

3\. Pavillions (PA)

4\. Parking Spots (PS)



\## ID Rules



Each property has a unique ID with a prefix:



\- Warehouses → WH01, WH02, ...

\- Small Warehouses → SWH01, SWH02, ...

\- Pavillions → PA01, PA02, ...

\- Parking Spots → PS01, PS02, ...



IDs must:

\- Be unique

\- Follow incremental numbering

\- Be generated automatically when new properties are added



\## Initial Data



The system should initialize with:



\- 23 Warehouses (WH01–WH23)

\- 25 Small Warehouses (SWH01–SWH25)

\- 259 Pavillions (PA01–PA259)

\- 434 Parking Spots (PS01–PS434)



These are starting values, not limits.

The system must support adding more properties in the future.




# ID Generation Rules



\- IDs must be auto-generated

\- Format must always follow prefix + zero-padded number

\- Example:

&#x20; - WH01, WH02, ..., WH99

&#x20; - PA001, PA002 if needed for larger ranges

\- The system must always find the next available ID



Do not hardcode limits or manually assign IDs.

