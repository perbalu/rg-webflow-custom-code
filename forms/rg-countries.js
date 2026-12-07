/**
 * RG native address-country options.
 *
 * Opt in with data-country-select="true" on a native select inside a form using
 * data-form-validation="true". Keep an empty-value placeholder option in Designer.
 * The French country dataset is bundled below, sorted using the existing fr-CH
 * collator, and retains its original MIT attribution at the end of this file.
 * Existing values/defaults and the native name/Required settings are preserved.
 * Finsweet observes the option changes; this module does not create its dropdown.
 * RGCountryFields.init(root) also supports explicitly initialized dynamic forms.
 * Load after validation and before placeholders so the final placeholder text wins.
 */

(function () {
    'use strict';

    // Native address-country selects with existing Webflow/Finsweet styling.
    // Add data-country-select="true" to the native select, keeping its empty
    // placeholder option in Designer. No network request is needed at runtime.
    if (window.RGCountryFields) {
      window.Webflow = window.Webflow || [];
      window.Webflow.push(function () {
        window.RGCountryFields.init();
      });
      return;
    }

    // French labels: i18n-iso-countries 7.14.0 (MIT; license below).
    const countries = [
      ['AF', 'Afghanistan'],
      ['AL', 'Albanie'],
      ['DZ', 'Algérie'],
      ['AS', 'Samoa américaines'],
      ['AD', 'Andorre'],
      ['AO', 'Angola'],
      ['AI', 'Anguilla'],
      ['AQ', 'Antarctique'],
      ['AG', 'Antigua-et-Barbuda'],
      ['AR', 'Argentine'],
      ['AM', 'Arménie'],
      ['AW', 'Aruba'],
      ['AU', 'Australie'],
      ['AT', 'Autriche'],
      ['AZ', 'Azerbaïdjan'],
      ['BS', 'Bahamas'],
      ['BH', 'Bahreïn'],
      ['BD', 'Bangladesh'],
      ['BB', 'Barbade'],
      ['BY', 'Biélorussie'],
      ['BE', 'Belgique'],
      ['BZ', 'Belize'],
      ['BJ', 'Bénin'],
      ['BM', 'Bermudes'],
      ['BT', 'Bhoutan'],
      ['BO', 'Bolivie'],
      ['BA', 'Bosnie-Herzégovine'],
      ['BW', 'Botswana'],
      ['BV', 'Île Bouvet'],
      ['BR', 'Brésil'],
      ['IO', 'Océan Indien Britannique'],
      ['BN', 'Brunei Darussalam'],
      ['BG', 'Bulgarie'],
      ['BF', 'Burkina Faso'],
      ['BI', 'Burundi'],
      ['KH', 'Cambodge'],
      ['CM', 'Cameroun'],
      ['CA', 'Canada'],
      ['CV', 'Cap-Vert'],
      ['KY', 'Îles Caïmans'],
      ['CF', 'République Centrafricaine'],
      ['TD', 'Tchad'],
      ['CL', 'Chili'],
      ['CN', 'Chine'],
      ['CX', 'Île Christmas'],
      ['CC', 'Îles Cocos'],
      ['CO', 'Colombie'],
      ['KM', 'Comores'],
      ['CG', 'République du Congo'],
      ['CD', 'République démocratique du Congo'],
      ['CK', 'Îles Cook'],
      ['CR', 'Costa Rica'],
      ['CI', "Côte-d'Ivoire"],
      ['HR', 'Croatie'],
      ['CU', 'Cuba'],
      ['CY', 'Chypre'],
      ['CZ', 'République Tchèque'],
      ['DK', 'Danemark'],
      ['DJ', 'Djibouti'],
      ['DM', 'Dominique'],
      ['DO', 'République Dominicaine'],
      ['EC', 'Équateur'],
      ['EG', 'Égypte'],
      ['SV', 'El Salvador'],
      ['GQ', 'Guinée équatoriale'],
      ['ER', 'Érythrée'],
      ['EE', 'Estonie'],
      ['ET', 'Éthiopie'],
      ['FK', 'Îles Malouines'],
      ['FO', 'Îles Féroé'],
      ['FJ', 'Fidji'],
      ['FI', 'Finlande'],
      ['FR', 'France'],
      ['GF', 'Guyane française'],
      ['PF', 'Polynésie française'],
      ['TF', 'Terres australes françaises'],
      ['GA', 'Gabon'],
      ['GM', 'Gambie'],
      ['GE', 'Géorgie'],
      ['DE', 'Allemagne'],
      ['GH', 'Ghana'],
      ['GI', 'Gibraltar'],
      ['GR', 'Grèce'],
      ['GL', 'Groenland'],
      ['GD', 'Grenade'],
      ['GP', 'Guadeloupe'],
      ['GU', 'Guam'],
      ['GT', 'Guatemala'],
      ['GN', 'Guinée'],
      ['GW', 'Guinée-Bissau'],
      ['GY', 'Guyana'],
      ['HT', 'Haïti'],
      ['HM', 'Îles Heard-et-MacDonald'],
      ['VA', 'Saint-Siège (Vatican)'],
      ['HN', 'Honduras'],
      ['HK', 'Hong Kong'],
      ['HU', 'Hongrie'],
      ['IS', 'Islande'],
      ['IN', 'Inde'],
      ['ID', 'Indonésie'],
      ['IR', 'Iran'],
      ['IQ', 'Irak'],
      ['IE', 'Irlande'],
      ['IL', 'Israël'],
      ['IT', 'Italie'],
      ['JM', 'Jamaïque'],
      ['JP', 'Japon'],
      ['JO', 'Jordanie'],
      ['KZ', 'Kazakhstan'],
      ['KE', 'Kenya'],
      ['KI', 'Kiribati'],
      ['KP', 'Corée du Nord'],
      ['KR', 'Corée du Sud'],
      ['KW', 'Koweït'],
      ['KG', 'Kirghizistan'],
      ['LA', 'Laos'],
      ['LV', 'Lettonie'],
      ['LB', 'Liban'],
      ['LS', 'Lesotho'],
      ['LR', 'Libéria'],
      ['LY', 'Libye'],
      ['LI', 'Liechtenstein'],
      ['LT', 'Lituanie'],
      ['LU', 'Luxembourg'],
      ['MO', 'Macao'],
      ['MK', 'Macédoine du Nord'],
      ['MG', 'Madagascar'],
      ['MW', 'Malawi'],
      ['MY', 'Malaisie'],
      ['MV', 'Maldives'],
      ['ML', 'Mali'],
      ['MT', 'Malte'],
      ['MH', 'Îles Marshall'],
      ['MQ', 'Martinique'],
      ['MR', 'Mauritanie'],
      ['MU', 'Maurice'],
      ['YT', 'Mayotte'],
      ['MX', 'Mexique'],
      ['FM', 'Micronésie'],
      ['MD', 'Moldavie'],
      ['MC', 'Monaco'],
      ['MN', 'Mongolie'],
      ['MS', 'Montserrat'],
      ['MA', 'Maroc'],
      ['MZ', 'Mozambique'],
      ['MM', 'Myanmar'],
      ['NA', 'Namibie'],
      ['NR', 'Nauru'],
      ['NP', 'Népal'],
      ['NL', 'Pays-Bas'],
      ['NC', 'Nouvelle-Calédonie'],
      ['NZ', 'Nouvelle-Zélande'],
      ['NI', 'Nicaragua'],
      ['NE', 'Niger'],
      ['NG', 'Nigéria'],
      ['NU', 'Niué'],
      ['NF', 'Île Norfolk'],
      ['MP', 'Îles Mariannes du Nord'],
      ['NO', 'Norvège'],
      ['OM', 'Oman'],
      ['PK', 'Pakistan'],
      ['PW', 'Palaos'],
      ['PS', 'Palestine'],
      ['PA', 'Panama'],
      ['PG', 'Papouasie-Nouvelle-Guinée'],
      ['PY', 'Paraguay'],
      ['PE', 'Pérou'],
      ['PH', 'Philippines'],
      ['PN', 'Îles Pitcairn'],
      ['PL', 'Pologne'],
      ['PT', 'Portugal'],
      ['PR', 'Porto Rico'],
      ['QA', 'Qatar'],
      ['RE', 'Réunion'],
      ['RO', 'Roumanie'],
      ['RU', 'Russie'],
      ['RW', 'Rwanda'],
      ['SH', 'Sainte-Hélène'],
      ['KN', 'Saint-Christophe-et-Niévès'],
      ['LC', 'Sainte-Lucie'],
      ['PM', 'Saint-Pierre-et-Miquelon'],
      ['VC', 'Saint-Vincent-et-les-Grenadines'],
      ['WS', 'Samoa'],
      ['SM', 'Saint-Marin'],
      ['ST', 'São Tomé-et-Principe'],
      ['SA', 'Arabie Saoudite'],
      ['SN', 'Sénégal'],
      ['SC', 'Seychelles'],
      ['SL', 'Sierra Leone'],
      ['SG', 'Singapour'],
      ['SK', 'Slovaquie'],
      ['SI', 'Slovénie'],
      ['SB', 'Îles Salomon'],
      ['SO', 'Somalie'],
      ['ZA', 'Afrique du Sud'],
      ['GS', 'Géorgie du Sud-et-les Îles Sandwich du Sud'],
      ['ES', 'Espagne'],
      ['LK', 'Sri Lanka'],
      ['SD', 'Soudan'],
      ['SR', 'Suriname'],
      ['SJ', 'Svalbard et Île Jan Mayen'],
      ['SZ', "Royaume d'Eswatini"],
      ['SE', 'Suède'],
      ['CH', 'Suisse'],
      ['SY', 'Syrie'],
      ['TW', 'Taïwan'],
      ['TJ', 'Tadjikistan'],
      ['TZ', 'République unie de Tanzanie'],
      ['TH', 'Thaïlande'],
      ['TL', 'Timor-Leste'],
      ['TG', 'Togo'],
      ['TK', 'Tokelau'],
      ['TO', 'Tonga'],
      ['TT', 'Trinité-et-Tobago'],
      ['TN', 'Tunisie'],
      ['TR', 'Turquie'],
      ['TM', 'Turkménistan'],
      ['TC', 'Îles Turques-et-Caïques'],
      ['TV', 'Tuvalu'],
      ['UG', 'Ouganda'],
      ['UA', 'Ukraine'],
      ['AE', 'Émirats Arabes Unis'],
      ['GB', 'Royaume-Uni'],
      ['US', "États-Unis d'Amérique"],
      ['UM', 'Îles mineures éloignées des États-Unis'],
      ['UY', 'Uruguay'],
      ['UZ', 'Ouzbékistan'],
      ['VU', 'Vanuatu'],
      ['VE', 'Venezuela'],
      ['VN', 'Vietnam'],
      ['VG', 'Îles vierges britanniques'],
      ['VI', 'Îles vierges américaines'],
      ['WF', 'Wallis-et-Futuna'],
      ['EH', 'Sahara occidental'],
      ['YE', 'Yémen'],
      ['ZM', 'Zambie'],
      ['ZW', 'Zimbabwe'],
      ['AX', 'Åland'],
      ['BQ', 'Bonaire, Saint-Eustache et Saba'],
      ['CW', 'Curaçao'],
      ['GG', 'Guernesey'],
      ['IM', 'Île de Man'],
      ['JE', 'Jersey'],
      ['ME', 'Monténégro'],
      ['BL', 'Saint-Barthélemy'],
      ['MF', 'Saint-Martin (partie française)'],
      ['RS', 'Serbie'],
      ['SX', 'Saint-Martin (partie néerlandaise)'],
      ['SS', 'Soudan du Sud'],
      ['XK', 'Kosovo'],
    ];
    const collator = new Intl.Collator('fr-CH', { sensitivity: 'base' });
    countries.sort(function (a, b) {
      return collator.compare(a[1], b[1]);
    });
    const codes = new Set(
      countries.map(function (country) {
        return country[0];
      }),
    );
    const ready = new WeakSet();
    const selector = 'form[data-form-validation="true"] select[data-country-select="true"]';

    function populate(select) {
      if (ready.has(select) || select.multiple) return 0;
      const options = Array.from(select.options);
      const placeholder = options.find(function (option) {
        return option.value === '';
      });
      // Keep editor-authored content when the required placeholder is absent or
      // an existing selected value cannot be represented by this country list.
      if (!placeholder || (select.value && !codes.has(select.value))) return 0;

      const selected = select.value;
      const defaults = new Set(
        options
          .filter(function (option) {
            return option.defaultSelected;
          })
          .map(function (option) {
            return option.value;
          }),
      );
      const fragment = select.ownerDocument.createDocumentFragment();
      fragment.appendChild(placeholder.cloneNode(true));
      countries.forEach(function (country) {
        const option = select.ownerDocument.createElement('option');
        option.value = country[0];
        option.textContent = country[1];
        option.defaultSelected = defaults.has(country[0]);
        fragment.appendChild(option);
      });

      select.replaceChildren(fragment);
      select.value = selected;
      ready.add(select);
      // Finsweet v2 observes option additions/removals and rebuilds its own list.
      // This event also synchronizes existing validation and selected labels.
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return 1;
    }

    window.RGCountryFields = {
      init: function (root) {
        root = root || document;
        const fields = Array.from(root.querySelectorAll(selector));
        if (root.matches && root.matches(selector)) fields.unshift(root);
        return fields.reduce(function (count, select) {
          return count + populate(select);
        }, 0);
      },
    };

    window.Webflow = window.Webflow || [];
    window.Webflow.push(function () {
      window.RGCountryFields.init();
    });
  })();

  /*
French country-name data from i18n-iso-countries 7.14.0:
https://github.com/michaelwittig/node-i18n-iso-countries

The MIT License (MIT)

Copyright (c) 2016 widdix GmbH

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


*/
